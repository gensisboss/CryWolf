import {
    _decorator,
    Color,
    Component,
    instantiate,
    Node,
    Prefab,
    profiler,
    ResolutionPolicy,
    resources,
    screen,
    UITransform,
    view,
} from 'cc';
import { cloneGameState, createInitialState, resolveTurn } from '../domain/GameRules';
import { Direction, GameState, GuideDefinition, LevelDefinition } from '../domain/GameTypes';
import { GameDataRepository } from '../data/GameDataRepository';
import { AssetCatalog } from '../presentation/AssetCatalog';
import { BoardView } from '../presentation/BoardView';
import { ProgressStore } from '../storage/ProgressStore';
import { createLabel, createPanel, createUiNode } from './UiFactory';
import { UiLayerManager } from './UiLayerManager';
import { SoundManager } from './SoundManager';
import { LoadingTransition } from './LoadingTransition';
import { BoardItemFactory } from './items/BoardItemFactory';
import { MainScreenUI } from './screens/MainScreenUI';
import { MainScreenLogic } from './screens/MainScreenLogic';
import { GameScreenUI } from './screens/GameScreenUI';
import { GameScreenLogic } from './screens/GameScreenLogic';
import { EditorScreenUI } from './screens/EditorScreenUI';
import { EditorScreenLogic } from './screens/EditorScreenLogic';
import { ResultModalUI } from './popups/ResultModalUI';
import { ResultModalLogic } from './popups/ResultModalLogic';
import { GuideScreenUI } from './screens/GuideScreenUI';
import { GuideScreenLogic } from './screens/GuideScreenLogic';
import { UiLayerLevel } from './core/UiLayerLevel';

const DESIGN_WIDTH = 1080;
const DESIGN_HEIGHT = 1920;
const LOGICAL_WIDTH = 430;
const LOGICAL_HEIGHT = 760;
const UI_SCALE = Math.min(DESIGN_WIDTH / LOGICAL_WIDTH, DESIGN_HEIGHT / LOGICAL_HEIGHT);

const { ccclass, property } = _decorator;

const DIRECTION_LABELS: Record<Direction, string> = {
    up: '上',
    down: '下',
    left: '左',
    right: '右',
};

@ccclass('GameApp')
export class GameApp extends Component {
    @property(Node) private uiMainRoot: Node | null = null;
    @property(Prefab) private uiMainPrefab: Prefab | null = null;
    @property(Prefab) private uiGamePrefab: Prefab | null = null;
    @property(Prefab) private uiGuidePrefab: Prefab | null = null;
    @property(Prefab) private uiEditorPrefab: Prefab | null = null;
    @property(Prefab) private uiResultModalPrefab: Prefab | null = null;
    @property(Node) private viewLayer: Node | null = null;
    @property(Node) private popLayer: Node | null = null;
    @property(Node) private guideLayer: Node | null = null;
    @property(Node) private transitionCloud: Node | null = null;

    private readonly assets = new AssetCatalog();
    private readonly repository = new GameDataRepository();
    private readonly store = new ProgressStore();
    private readonly items = new BoardItemFactory(this.assets);

    private uiLayers!: UiLayerManager;
    private sounds!: SoundManager;
    private screenWidth = 430;
    private screenHeight = 760;

    private levels: LevelDefinition[] = [];
    private guides: GuideDefinition[] = [];
    private currentLevel = 0;
    private maxUnlockedLevel = 0;
    private maxCompletedLevels = 0;
    private seenGuideLevels = new Set<number>();
    private state: GameState | null = null;
    private playtestLevel: LevelDefinition | null = null;
    private progressTracking = true;
    private isMoving = false;
    private isTransitioning = false;
    private history: GameState[] = [];

    private gameLogic: GameScreenLogic | null = null;
    private editorLogic: EditorScreenLogic | null = null;
    private guideLogic: GuideScreenLogic | null = null;
    private mainLogic: MainScreenLogic | null = null;
    private board: BoardView | null = null;

    public start(): void {
        void this.boot();
    }

    protected onDestroy(): void {
        view.off('canvas-resize', this.handleCanvasResize, this);
        LoadingTransition.dispose(this.transitionCloud);
    }

    private async boot(): Promise<void> {
        profiler.hideStats();
        try {
            this.updateViewportMetrics();
            this.ensureLayerNodes();
            this.configureLayerNodes();
            this.uiLayers = new UiLayerManager({
                [UiLayerLevel.View]: this.requireLayer(this.viewLayer, 'View'),
                [UiLayerLevel.Pop]: this.requireLayer(this.popLayer, 'Pop'),
                [UiLayerLevel.Guide]: this.requireLayer(this.guideLayer, 'Guide'),
            });
            this.sounds = new SoundManager(this.node);
            if (this.transitionCloud) {
                LoadingTransition.configure(this.transitionCloud, this.node, DESIGN_WIDTH * 1.2);
            }
            view.on('canvas-resize', this.handleCanvasResize, this);

            await this.resolveScreenPrefabs();
            this.ensureMainScreen();
            const [levels, guides] = await Promise.all([
                this.repository.loadLevels(),
                this.repository.loadGuides(),
                this.assets.load(),
                this.items.load(),
                this.sounds.load(),
            ]).then(([loadedLevels, loadedGuides]) => [loadedLevels, loadedGuides] as const);
            this.levels = levels;
            this.guides = guides;
            if (this.levels.length === 0) throw new Error('No playable levels found');

            this.maxCompletedLevels = Math.min(this.store.loadMaxCompletedLevels(), this.levels.length);
            this.maxUnlockedLevel = Math.min(this.maxCompletedLevels, this.levels.length - 1);
            this.currentLevel = this.resumeLevelIndex();
            this.seenGuideLevels = this.store.loadSeenGuideLevels();
            this.state = createInitialState(this.levels[this.currentLevel]);
            this.showStartScreen();
            this.sounds.playMusic();
        } catch (error) {
            console.error('[GameApp] boot failed', error);
            this.showBootError(error instanceof Error ? error.message : String(error));
        }
    }

    /**
     * UIMain 常驻 View：优先用场景节点；若被编辑器清掉，则从预制体实例化一次并挂到 View，之后只显隐不销毁。
     */
    private ensureMainScreen(): void {
        const viewRoot = this.requireLayer(this.viewLayer, 'View');
        let main = this.uiMainRoot?.isValid ? this.uiMainRoot : viewRoot.getChildByName('UIMain');
        if (!main?.isValid) {
            if (!this.uiMainPrefab) {
                throw new Error('Main scene is missing UIMain node and uiMainPrefab');
            }
            main = instantiate(this.uiMainPrefab);
            main.name = 'UIMain';
            viewRoot.addChild(main);
        } else if (main.parent !== viewRoot) {
            viewRoot.addChild(main);
        }
        this.uiMainRoot = main;
        this.uiLayers.registerPersistent(main);
        main.active = false;
    }

    /** 场景 Inspector 未绑定时，从 resources 回退加载屏幕/弹窗预制体。 */
    private async resolveScreenPrefabs(): Promise<void> {
        const slots: Array<{ assign: (prefab: Prefab) => void; current: Prefab | null; path: string }> = [
            { assign: (prefab) => { this.uiMainPrefab = prefab; }, current: this.uiMainPrefab, path: 'ui/screens/UIMain' },
            { assign: (prefab) => { this.uiGamePrefab = prefab; }, current: this.uiGamePrefab, path: 'ui/screens/UIGame' },
            { assign: (prefab) => { this.uiGuidePrefab = prefab; }, current: this.uiGuidePrefab, path: 'ui/screens/UIGuide' },
            { assign: (prefab) => { this.uiEditorPrefab = prefab; }, current: this.uiEditorPrefab, path: 'ui/screens/UIEditor' },
            { assign: (prefab) => { this.uiResultModalPrefab = prefab; }, current: this.uiResultModalPrefab, path: 'ui/popups/UIResultModal' },
        ];
        await Promise.all(slots.map(async ({ assign, current, path }) => {
            if (current) return;
            const prefab = await new Promise<Prefab>((resolve, reject) => {
                resources.load(path, Prefab, (error, asset) => {
                    if (error || !asset) {
                        reject(error ?? new Error(`Missing prefab resource: ${path}`));
                        return;
                    }
                    resolve(asset);
                });
            });
            assign(prefab);
        }));
    }

    private requireLayer(node: Node | null, name: string): Node {
        if (!node) throw new Error(`Main scene is missing layer node: ${name}`);
        return node;
    }

    /** 场景未绑定时，在 Canvas 下补齐 View / Pop / Guide 分层节点。 */
    private ensureLayerNodes(): void {
        const canvas = this.node;
        const cloud = this.transitionCloud ?? canvas.getChildByName('TransitionCloud');
        const ensure = (current: Node | null, name: string): Node => {
            if (current?.isValid) return current;
            const existing = canvas.getChildByName(name);
            if (existing) return existing;
            const layer = createUiNode(canvas, name, this.screenWidth, this.screenHeight);
            if (cloud) layer.setSiblingIndex(cloud.getSiblingIndex());
            return layer;
        };
        this.viewLayer = ensure(this.viewLayer, 'View');
        this.popLayer = ensure(this.popLayer, 'Pop');
        this.guideLayer = ensure(this.guideLayer, 'Guide');
        // 固定绘制顺序：View < Pop < Guide < TransitionCloud
        this.viewLayer.setSiblingIndex(Math.max(0, (cloud?.getSiblingIndex() ?? canvas.children.length) - 3));
        this.popLayer.setSiblingIndex(this.viewLayer.getSiblingIndex() + 1);
        this.guideLayer.setSiblingIndex(this.popLayer.getSiblingIndex() + 1);
        if (cloud) cloud.setSiblingIndex(this.guideLayer.getSiblingIndex() + 1);
    }

    private configureLayerNodes(): void {
        for (const layer of [this.viewLayer, this.popLayer, this.guideLayer]) {
            if (!layer?.isValid) continue;
            const transform = layer.getComponent(UITransform) ?? layer.addComponent(UITransform);
            transform.setContentSize(this.screenWidth, this.screenHeight);
            layer.setScale(UI_SCALE, UI_SCALE, 1);
            layer.setPosition(0, 0, 0);
        }
    }

    private updateViewportMetrics(): void {
        const frameSize = screen.windowSize;
        const resolutionPolicy = frameSize.height >= frameSize.width
            ? ResolutionPolicy.FIXED_WIDTH
            : ResolutionPolicy.SHOW_ALL;
        view.setDesignResolutionSize(DESIGN_WIDTH, DESIGN_HEIGHT, resolutionPolicy);
        const visible = view.getVisibleSize();
        this.screenWidth = visible.width / UI_SCALE;
        this.screenHeight = visible.height / UI_SCALE;
    }

    private handleCanvasResize(): void {
        const activeScreen = this.uiLayers.currentViewName;
        this.updateViewportMetrics();
        this.configureLayerNodes();
        this.closeModal();
        this.closeGuide(false);

        if (activeScreen === 'UIGame' && this.state) {
            this.buildGameScreen();
        } else if (activeScreen === 'UIEditor') {
            this.showEditorScreen();
        } else if (activeScreen === 'UIMain') {
            this.showStartScreen();
        }
    }

    private showBootError(detail: string): void {
        if (!this.uiLayers) {
            this.ensureLayerNodes();
            this.configureLayerNodes();
            this.uiLayers = new UiLayerManager({
                [UiLayerLevel.View]: this.requireLayer(this.viewLayer, 'View'),
                [UiLayerLevel.Pop]: this.requireLayer(this.popLayer, 'Pop'),
                [UiLayerLevel.Guide]: this.requireLayer(this.guideLayer, 'Guide'),
            });
        }
        const layer = this.uiLayers.getLayerRoot(UiLayerLevel.View);
        for (const child of [...layer.children]) {
            if (this.uiLayers.isPersistent(child)) {
                child.active = false;
                continue;
            }
            child.destroy();
        }
        createPanel(layer, 'BootErrorBackground', this.screenWidth, this.screenHeight, 0, 0, {
            fill: new Color(60, 86, 53),
        });
        createLabel(
            layer,
            'BootError',
            `游戏资源加载失败\n${detail}`,
            this.screenWidth - 40,
            220,
            20,
            new Color(255, 246, 216),
        );
    }

    private showScreenPrefab(prefab: Prefab | null, name: string): Node {
        this.uiLayers.closeFrom(UiLayerLevel.Pop);
        if (!prefab) throw new Error(`Main scene is missing prefab: ${name}`);
        const screenRoot = this.uiLayers.showPrefab(
            UiLayerLevel.View,
            prefab,
            this.screenWidth,
            this.screenHeight,
            name,
        );
        this.board = null;
        this.gameLogic = null;
        return screenRoot;
    }

    private showStartScreen(): void {
        this.progressTracking = true;
        this.playtestLevel = null;
        this.history = [];
        this.uiLayers.closeFrom(UiLayerLevel.Pop);
        const root = this.uiLayers.showPersistent(
            UiLayerLevel.View,
            this.requireMainScreen(),
            this.screenWidth,
            this.screenHeight,
            'UIMain',
        );
        this.board = null;
        this.gameLogic = null;
        if (!this.mainLogic) {
            const ui = new MainScreenUI(root);
            this.mainLogic = new MainScreenLogic(ui, {
                onStart: () => {
                    this.sounds.play('click', 0.75);
                    void this.startMainGame();
                },
                onOpenEditor: () => {
                    this.sounds.play('click', 0.75);
                    this.showEditorScreen();
                },
            });
            this.mainLogic.bind();
        }
    }

    private requireMainScreen(): Node {
        if (!this.uiMainRoot?.isValid) {
            this.ensureMainScreen();
        }
        if (!this.uiMainRoot?.isValid) {
            throw new Error('Main scene is missing resident UIMain under View');
        }
        return this.uiMainRoot;
    }

    private async startMainGame(): Promise<void> {
        if (this.isTransitioning || this.levels.length === 0) return;
        this.progressTracking = true;
        this.playtestLevel = null;
        this.currentLevel = this.resumeLevelIndex();
        await this.transitionToLevel(this.currentLevel);
    }

    private resumeLevelIndex(): number {
        return Math.min(this.maxCompletedLevels, Math.max(0, this.levels.length - 1));
    }

    private buildGameScreen(): void {
        if (!this.state) return;
        const root = this.showScreenPrefab(this.uiGamePrefab, 'UIGame');
        const ui = new GameScreenUI(root);
        this.gameLogic = new GameScreenLogic(ui, this.assets, this.items, {
            onHome: () => this.goHome(),
            onReplay: () => void this.resetLevel(),
            onPrevious: () => void this.goPreviousLevel(),
            onNext: () => void this.goNextLevel(),
            onUndo: () => void this.undoPlaytestMove(),
            onSwipe: (direction) => void this.move(direction),
        });
        this.gameLogic.bind({
            progressTracking: this.progressTracking,
            levelNumberText: this.progressTracking ? `第 ${this.currentLevel + 1} 关` : '关卡试玩',
            levelTitle: this.state.level.title ?? '自定义关卡',
            state: this.state,
        });
        this.board = this.gameLogic.board;
        this.updateUndoButton();
    }

    private async move(direction: Direction): Promise<void> {
        if (!this.state || !this.board || !this.gameLogic || this.state.status !== 'playing') return;
        if (this.isMoving || this.isTransitioning || this.guideLogic?.active) return;

        if (!this.progressTracking) this.history.push(cloneGameState(this.state));
        this.isMoving = true;
        this.updateUndoButton();
        this.sounds.play('slide', 0.72);
        const resolution = resolveTurn(this.state, direction);
        await this.board.animateTurn(resolution);
        this.state = resolution.state;
        this.board.followSheep(this.state, resolution);
        this.board.render(this.state);
        this.gameLogic.updateHud(this.state);
        this.isMoving = false;

        if (resolution.events.escaped.length > 0) this.sounds.play('escape', 0.82);
        if (resolution.events.attacks.length > 0 || resolution.events.eaten.length > 0) this.sounds.play('eat', 0.88);
        if (resolution.events.trappedSheep.length > 0) this.sounds.play('trap', 0.85);
        if (resolution.events.trappedWolves.length > 0) this.sounds.play('death', 0.78);

        if (this.state.status === 'win') {
            this.sounds.play('win', 0.9);
            this.gameLogic.setMessage('成功，小羊已逃进羊村');
            if (this.progressTracking) this.recordCompletedLevel();
            const isLast = this.progressTracking && this.currentLevel >= this.levels.length - 1;
            this.showResultModal(
                isLast ? '狼来了通关' : '逃跑成功',
                isLast ? '小羊都走过了山路，回到首页可以重新开始。' : '小羊成功逃脱，继续穿过下一条山路。',
                this.progressTracking && !isLast,
            );
        } else if (this.state.status === 'lose') {
            this.sounds.play('lose', 0.9);
            this.gameLogic.setMessage('小羊被狼拦住了，请重新规划路线');
            this.showResultModal('逃跑失败', '没有小羊可以继续进楼，重走这一段山路。', false);
        } else {
            this.gameLogic.setMessage(`小羊和野狼向${DIRECTION_LABELS[direction]}滑动`);
        }
        this.updateUndoButton();
    }

    private recordCompletedLevel(): void {
        const completed = Math.min(this.currentLevel + 1, this.levels.length);
        if (completed <= this.maxCompletedLevels) return;
        this.maxCompletedLevels = completed;
        this.maxUnlockedLevel = Math.min(completed, this.levels.length - 1);
        this.store.saveMaxCompletedLevels(this.maxCompletedLevels);
    }

    private async resetLevel(): Promise<void> {
        if (this.isMoving || this.isTransitioning) return;
        const level = this.progressTracking ? this.levels[this.currentLevel] : this.playtestLevel;
        if (!level) return;
        await this.transitionToLevel(this.currentLevel);
    }

    private async goPreviousLevel(): Promise<void> {
        if (!this.progressTracking || this.isMoving || this.isTransitioning || this.guideLogic?.active) return;
        if (this.currentLevel <= 0) {
            this.gameLogic?.setMessage('已经是第一关');
            return;
        }
        await this.transitionToLevel(this.currentLevel - 1);
    }

    private async goNextLevel(): Promise<void> {
        if (!this.progressTracking || this.isMoving || this.isTransitioning || this.guideLogic?.active) return;
        if (this.currentLevel >= this.levels.length - 1) {
            this.gameLogic?.setMessage('狼来了已经走到终章');
            return;
        }
        if (this.currentLevel >= this.maxUnlockedLevel) {
            this.gameLogic?.setMessage('请先通关当前关卡，才能进入下一关');
            return;
        }
        await this.transitionToLevel(this.currentLevel + 1);
    }

    private async transitionToLevel(index: number): Promise<void> {
        if (this.isMoving || this.isTransitioning) return;
        this.isTransitioning = true;
        this.sounds.play('transition', 0.65);
        this.closeModal();
        this.closeGuide(false);
        try {
            await LoadingTransition.run(async () => {
                this.currentLevel = index;
                const level = this.progressTracking ? this.levels[index] : this.playtestLevel;
                if (level) this.state = createInitialState(level);
                this.history = [];
                this.buildGameScreen();
                await new Promise<void>((resolve) => this.scheduleOnce(resolve));
            });
        } finally {
            this.isTransitioning = false;
        }
        this.maybeShowGuide();
    }

    private showResultModal(title: string, message: string, showNext: boolean): void {
        this.closeModal();
        if (!this.uiResultModalPrefab) throw new Error('Main scene is missing prefab: UIResultModal');
        const root = this.uiLayers.showPrefab(
            UiLayerLevel.Pop,
            this.uiResultModalPrefab,
            this.screenWidth,
            this.screenHeight,
            'UIResultModal',
        );
        const ui = new ResultModalUI(root);
        new ResultModalLogic(ui, {
            onHome: () => this.goHome(),
            onReplay: () => void this.resetLevel(),
            onNext: () => void this.goNextLevel(),
        }).bind(title, message, showNext);
    }

    private closeModal(): void {
        this.uiLayers.close(UiLayerLevel.Pop);
    }

    private goHome(): void {
        if (this.isMoving || this.isTransitioning) return;
        this.closeModal();
        this.closeGuide(false);
        this.progressTracking = true;
        this.playtestLevel = null;
        this.currentLevel = this.resumeLevelIndex();
        this.state = createInitialState(this.levels[this.currentLevel]);
        this.showStartScreen();
    }

    private maybeShowGuide(): void {
        if (!this.progressTracking || !this.state || !this.board || !this.uiGuidePrefab) return;
        const levelNumber = this.currentLevel + 1;
        const guide = this.guides.find((candidate) => candidate.level === levelNumber);
        if (!guide || this.seenGuideLevels.has(levelNumber)) return;
        if (guide.highlight.row >= this.state.rows || guide.highlight.col >= this.state.cols) return;

        const layerRoot = this.uiLayers.getLayerRoot(UiLayerLevel.Guide);
        const root = this.uiLayers.showPrefab(
            UiLayerLevel.Guide,
            this.uiGuidePrefab,
            this.screenWidth,
            this.screenHeight,
            'UIGuide',
        );
        const ui = new GuideScreenUI(root);
        this.guideLogic = new GuideScreenLogic(
            ui,
            this.sounds,
            this.store,
            this.seenGuideLevels,
            this.screenWidth,
            this.screenHeight,
            { onClosed: () => this.closeGuide(false) },
        );
        if (!this.guideLogic.bind(guide, this.state, this.board, layerRoot)) {
            this.closeGuide(false);
        }
    }

    private closeGuide(markSeen: boolean): void {
        if (this.guideLogic) {
            if (markSeen && this.guideLogic.active) {
                this.seenGuideLevels.add(this.guideLogic.active.level);
                this.store.saveSeenGuideLevels(this.seenGuideLevels);
            }
            this.guideLogic = null;
        }
        this.uiLayers.close(UiLayerLevel.Guide);
    }

    private updateUndoButton(): void {
        if (!this.gameLogic) return;
        const enabled = !this.progressTracking && !this.isMoving && !this.isTransitioning && this.history.length > 0;
        this.gameLogic.updateUndoButton(enabled);
    }

    private async undoPlaytestMove(): Promise<void> {
        if (this.progressTracking || this.isMoving || this.isTransitioning || !this.board || !this.gameLogic) return;
        if (this.history.length === 0) return;
        const previous = this.history.pop();
        if (!previous) return;
        this.isMoving = true;
        this.updateUndoButton();
        await this.board.animateRestore(previous);
        this.sounds.play('undo', 0.75);
        this.state = cloneGameState(previous);
        this.gameLogic.updateHud(this.state);
        this.gameLogic.setMessage('已返回上一步');
        this.isMoving = false;
        this.updateUndoButton();
    }

    private showEditorScreen(): void {
        if (this.isMoving || this.isTransitioning) return;
        const root = this.showScreenPrefab(this.uiEditorPrefab, 'UIEditor');
        const ui = new EditorScreenUI(root);
        const actions = {
            onHome: () => this.showStartScreen(),
            onPlay: (level: LevelDefinition) => void this.playEditorLevel(level),
            onRebuild: () => this.showEditorScreen(),
            scheduleOnce: (callback: () => void, delay?: number) => this.scheduleOnce(callback, delay),
            isEditorActive: () => this.uiLayers.currentViewName === 'UIEditor',
        };
        if (!this.editorLogic) {
            this.editorLogic = new EditorScreenLogic(this.assets, this.items, this.sounds, this.store, actions);
            this.editorLogic.loadSavedLevel();
        }
        this.editorLogic.attach(ui);
        this.editorLogic.bind();
        this.board = this.editorLogic.board;
    }

    private async playEditorLevel(level: LevelDefinition): Promise<void> {
        if (this.isMoving || this.isTransitioning) return;
        this.playtestLevel = level;
        this.progressTracking = false;
        this.history = [];
        await this.transitionToLevel(this.currentLevel);
    }
}
