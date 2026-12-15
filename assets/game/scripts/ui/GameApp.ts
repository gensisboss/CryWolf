import {
    _decorator,
    BlockInputEvents,
    Canvas,
    Color,
    Component,
    Node,
    profiler,
    ResolutionPolicy,
    screen,
    Sprite,
    UITransform,
    view,
} from 'cc';
import { cloneGameState, createInitialState, resolveTurn } from '../domain/GameRules';
import { Direction, GameState, GuideDefinition, LevelDefinition } from '../domain/GameTypes';
import { GameDataRepository } from '../data/GameDataRepository';
import { AssetCatalog } from '../presentation/AssetCatalog';
import { BoardView } from '../presentation/BoardView';
import { SolarTermWeatherSystem } from '../presentation/SolarTermWeatherSystem';
import { ProgressStore } from '../storage/ProgressStore';
import { createLabel, createPanel, createUiNode } from './UiFactory';
import { SoundManager } from './SoundManager';
import { LoadingTransition } from './LoadingTransition';
import { UIButton } from './core/UIButton';
import { BoardItemFactory } from './items/BoardItemFactory';
import { MainScreenUI } from './screens/MainScreenUI';
import { MainScreenLogic } from './screens/MainScreenLogic';
import { GameScreenUI } from './screens/GameScreenUI';
import { GameScreenLogic } from './screens/GameScreenLogic';
import { EditorScreenUI } from './screens/EditorScreenUI';
import { EDITOR_GROUPS, EditorScreenLogic } from './screens/EditorScreenLogic';
import { ResultModalUI } from './popups/ResultModalUI';
import { ResultAnimation, ResultModalLogic } from './popups/ResultModalLogic';
import { GuideScreenUI } from './screens/GuideScreenUI';
import { GuideScreenLogic } from './screens/GuideScreenLogic';
import { UiLayerLevel } from './core/UiLayerLevel';
import { ViewManager } from './ViewManager';

const DESIGN_WIDTH = 1080;
const DESIGN_HEIGHT = 1920;
const LOGICAL_WIDTH = 430;
const LOGICAL_HEIGHT = 760;
const UI_SCALE = Math.min(DESIGN_WIDTH / LOGICAL_WIDTH, DESIGN_HEIGHT / LOGICAL_HEIGHT);

const { ccclass, property } = _decorator;

@ccclass('GameApp')
export class GameApp extends Component {
    @property(Node) private viewLayer: Node | null = null;
    @property(Node) private weatherLayer: Node | null = null;
    @property(Node) private popLayer: Node | null = null;
    @property(Node) private guideLayer: Node | null = null;
    @property(Node) private transitionCloud: Node | null = null;
    /** 为 true 时，下一关跳转受最大通关数限制；为 false 时可自由跳关。 */
    @property
    private limitLevelJumpByMaxCompleted = true;

    private readonly assets = new AssetCatalog(() => this.currentLevel);
    private readonly repository = new GameDataRepository();
    private readonly store = new ProgressStore();
    private readonly items = new BoardItemFactory(this.assets);

    private views!: ViewManager;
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
    private moves = 0;

    private gameLogic: GameScreenLogic | null = null;
    private editorLogic: EditorScreenLogic | null = null;
    private guideLogic: GuideScreenLogic | null = null;
    private mainLogic: MainScreenLogic | null = null;
    private board: BoardView | null = null;
    private weatherSystem: SolarTermWeatherSystem | null = null;

    public start(): void {
        void this.boot();
    }

    protected onDestroy(): void {
        view.off('canvas-resize', this.handleCanvasResize, this);
        UIButton.setClickSoundPlayer(null);
        LoadingTransition.dispose(this.transitionCloud);
    }

    private async boot(): Promise<void> {
        profiler.hideStats();
        try {
            this.updateViewportMetrics();
            this.ensureLayerNodes();
            this.configureLayerNodes();
            this.views = new ViewManager({
                [UiLayerLevel.View]: this.requireLayer(this.viewLayer, 'View'),
                [UiLayerLevel.Pop]: this.requireLayer(this.popLayer, 'Pop'),
                [UiLayerLevel.Guide]: this.requireLayer(this.guideLayer, 'Guide'),
            });
            // 先亮主界面，再后台加载其余资源，避免空白闪一下。
            const main = this.views.prepareMainScreen(this.screenWidth, this.screenHeight);
            this.sounds = new SoundManager(this.node);
            UIButton.setClickSoundPlayer((volume) => this.sounds.play('click', volume));
            if (this.transitionCloud) {
                LoadingTransition.configure(this.transitionCloud, this.node, DESIGN_WIDTH * 1.2);
            }
            view.on('canvas-resize', this.handleCanvasResize, this);

            this.mainLogic = new MainScreenLogic(new MainScreenUI(main), {
                onStart: () => void this.startMainGame(),
                onOpenEditor: () => void this.openEditor(),
            });
            this.mainLogic.bind(this.sounds, this.store.loadMaxCompletedLevels());
            const boardReady = this.repository.loadLevels().then(async levels => {
                if (!levels.length) throw new Error('No playable levels found');
                const index = Math.min(this.store.loadMaxCompletedLevels(), levels.length - 1);
                await this.assets.loadBoard(levels[index].map, index);
                return levels;
            });
            const [levels, guides] = await Promise.all([
                boardReady,
                this.repository.loadGuides(),
                this.views.load(),
                this.items.load(),
            ]);
            if (!this.isValid) return;
            this.levels = levels;
            this.guides = guides;

            this.maxCompletedLevels = Math.min(this.store.loadMaxCompletedLevels(), this.levels.length);
            this.maxUnlockedLevel = Math.min(this.maxCompletedLevels, this.levels.length - 1);
            this.currentLevel = this.resumeLevelIndex();
            this.weatherSystem?.applyLevel(this.currentLevel + 1);
            this.seenGuideLevels = this.store.loadSeenGuideLevels();
            this.state = createInitialState(this.levels[this.currentLevel]);
            this.mainLogic.ready(this.maxCompletedLevels, this.levels.length);
            void this.sounds.load();
            void this.prepareResults().catch(error => console.warn('Result preload failed', error));
        } catch (error) {
            console.error('[GameApp] boot failed', error);
            this.showBootError(error instanceof Error ? error.message : String(error));
        }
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
        this.weatherLayer = ensure(this.weatherLayer, 'WeatherSystem');
        this.popLayer = ensure(this.popLayer, 'Pop');
        this.guideLayer = ensure(this.guideLayer, 'Guide');
        this.viewLayer.setSiblingIndex(Math.max(0, (cloud?.getSiblingIndex() ?? canvas.children.length) - 4));
        this.weatherLayer.setSiblingIndex(this.viewLayer.getSiblingIndex());
        this.popLayer.setSiblingIndex(this.viewLayer.getSiblingIndex() + 1);
        this.guideLayer.setSiblingIndex(this.popLayer.getSiblingIndex() + 1);
        if (cloud) cloud.setSiblingIndex(this.guideLayer.getSiblingIndex() + 1);
        this.weatherSystem = this.weatherLayer.getComponent(SolarTermWeatherSystem)
            ?? this.weatherLayer.addComponent(SolarTermWeatherSystem);
    }

    private configureLayerNodes(): void {
        const bg = this.node.getChildByName('Background');
        const size = bg?.getComponent(Sprite)?.spriteFrame?.originalSize;
        if (bg && size) {
            const scale = Math.max(this.screenWidth / size.width, this.screenHeight / size.height) * UI_SCALE;
            bg.getComponent(UITransform)!.setContentSize(size);
            bg.setScale(scale, scale, 1);
        }
        for (const layer of [this.viewLayer, this.weatherLayer, this.popLayer, this.guideLayer]) {
            if (!layer?.isValid) continue;
            const transform = layer.getComponent(UITransform) ?? layer.addComponent(UITransform);
            transform.setContentSize(this.screenWidth, this.screenHeight);
            layer.setScale(UI_SCALE, UI_SCALE, 1);
            layer.setPosition(0, 0, 0);
        }
    }

    private updateViewportMetrics(): void {
        const frameSize = screen.windowSize;
        const resolutionPolicy = frameSize.height / frameSize.width >= DESIGN_HEIGHT / DESIGN_WIDTH
            ? ResolutionPolicy.FIXED_WIDTH
            : ResolutionPolicy.FIXED_HEIGHT;
        view.setDesignResolutionSize(DESIGN_WIDTH, DESIGN_HEIGHT, resolutionPolicy);
        // The canvas camera has already sized itself using the project's initial fit policy.
        this.node.getComponent(Canvas)!.alignCanvasWithScreen = true;
        const visible = view.getVisibleSize();
        this.screenWidth = visible.width / UI_SCALE;
        this.screenHeight = visible.height / UI_SCALE;
    }

    private handleCanvasResize(): void {
        const activeScreen = this.views.currentViewName;
        this.updateViewportMetrics();
        this.configureLayerNodes();
        if (activeScreen === 'UIGame') this.gameLogic?.layout(this.screenWidth, this.screenHeight);
        this.weatherSystem?.applyLevel(this.currentLevel + 1);
        // Do not destroy nodes with live tweens or dismiss a result on orientation changes.
        if (activeScreen === 'UIGame' && this.guideLogic?.active) {
            this.closeGuide(false);
            this.maybeShowGuide();
        }
        const modal = this.popLayer?.getChildByName('UIResultModal');
        modal?.getComponent(UITransform)?.setContentSize(this.screenWidth, this.screenHeight);
        const shade = modal?.getChildByPath('PrefabContent/ModalShade');
        shade?.getComponent(UITransform)?.setContentSize(this.screenWidth, this.screenHeight);
    }

    private showBootError(detail: string): void {
        if (!this.views) {
            this.ensureLayerNodes();
            this.configureLayerNodes();
            this.views = new ViewManager({
                [UiLayerLevel.View]: this.requireLayer(this.viewLayer, 'View'),
                [UiLayerLevel.Pop]: this.requireLayer(this.popLayer, 'Pop'),
                [UiLayerLevel.Guide]: this.requireLayer(this.guideLayer, 'Guide'),
            });
        }
        const layer = this.views.getLayerRoot(UiLayerLevel.View);
        for (const child of [...layer.children]) {
            if (this.views.isPersistent(child)) {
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

    private showView(key: 'UIGame' | 'UIEditor'): Node {
        this.disposeGameScreen();
        const root = this.views.show(key, this.screenWidth, this.screenHeight);
        return root;
    }

    private disposeGameScreen(): void {
        this.gameLogic?.dispose();
        this.board = null;
        this.gameLogic = null;
    }

    private showStartScreen(): void {
        this.progressTracking = true;
        this.playtestLevel = null;
        this.history = [];
        this.disposeGameScreen();
        this.views.show('UIMain', this.screenWidth, this.screenHeight);
        this.mainLogic?.bind(this.sounds, this.maxCompletedLevels, this.levels.length);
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
        const root = this.showView('UIGame');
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
            sounds: this.sounds,
            moves: this.moves,
        });
        this.board = this.gameLogic.board;
        this.gameLogic.layout(this.screenWidth, this.screenHeight);
        this.weatherSystem?.applyLevel(this.currentLevel + 1);
        this.updateUndoButton();
    }

    private async move(direction: Direction): Promise<void> {
        if (!this.state || !this.board || !this.gameLogic || this.state.status !== 'playing') return;
        if (this.isMoving || this.isTransitioning || this.guideLogic?.active) return;

        const resolution = resolveTurn(this.state, direction);
        const { escaped, attacks, trappedSheep, trappedWolves } = resolution.events;
        const moved = resolution.movements.some(({ from, to }) => from.row !== to.row || from.col !== to.col);
        if (!moved && !attacks.length && !escaped.length && !trappedSheep.length && !trappedWolves.length) {
            this.sounds.play('click', 0.26);
            return;
        }
        if (!this.progressTracking) this.history.push(cloneGameState(this.state));
        this.isMoving = true;
        this.updateUndoButton();
        if (moved) this.sounds.play('slide', 0.66);
        await this.board.animateTurn(resolution, () => {
            if (escaped.length) this.sounds.play('escape', 0.72);
            if (trappedSheep.length || trappedWolves.length) this.sounds.play('trap', 0.66);
            if (trappedSheep.length) this.sounds.play('death', 0.52);
            if (attacks.length) {
                this.sounds.play('wolf', 0.56);
                this.scheduleOnce(() => this.sounds.play('eat', 0.72), 0.2);
            }
        });
        this.state = resolution.state;
        this.gameLogic.updateHud(this.state, ++this.moves);
        this.isMoving = false;

        if (this.state.status === 'win') {
            this.sounds.play('win', 0.9);
            if (this.progressTracking) this.recordCompletedLevel();
            const isLast = this.progressTracking && this.currentLevel >= this.levels.length - 1;
            this.showResultModal(this.progressTracking && !isLast, 'win');
        } else if (this.state.status === 'lose') {
            this.sounds.play('lose', 0.9);
            // Wolves attack after traps resolve, so a final attack wins a mixed turn.
            this.showResultModal(false, trappedSheep.length && !attacks.length ? 'trap' : 'wolf');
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
        if (this.limitLevelJumpByMaxCompleted && this.currentLevel >= this.maxUnlockedLevel) {
            this.gameLogic?.setMessage('请先通关当前关卡，才能进入下一关');
            return;
        }
        await this.transitionToLevel(this.currentLevel + 1);
    }

    private preloadAdjacentBoards(index: number): void {
        for (const neighbor of [index + 1, index - 1]) {
            const level = this.levels[neighbor];
            if (!level) continue;
            void this.assets.loadBoard(level.map, neighbor).catch(error => {
                console.warn('Board preload failed; retry on entry', neighbor, error);
            });
        }
    }

    private async transitionToLevel(index: number): Promise<void> {
        if (this.isMoving || this.isTransitioning) return;
        this.isTransitioning = true;
        this.sounds.play('transition', 0.65);
        this.closeModal();
        this.closeGuide(false);
        try {
            const level = this.progressTracking ? this.levels[index] : this.playtestLevel;
            if (!level) return;
            // Start uncached downloads while the cloud is moving in.
            const boardReady = this.assets.loadBoard(level.map, index).then(() => null, error => ({ error }));
            await LoadingTransition.run(async () => {
                const failure = await boardReady;
                if (failure) throw failure.error;
                this.currentLevel = index;
                this.state = createInitialState(level);
                this.history = [];
                this.moves = 0;
                this.buildGameScreen();
                if (this.progressTracking) this.preloadAdjacentBoards(index);
                await new Promise<void>((resolve) => this.scheduleOnce(resolve));
            });
        } catch (error) {
            console.error('Level load failed', error);
            this.gameLogic?.setMessage('关卡加载失败，请重试');
        } finally {
            this.isTransitioning = false;
        }
        this.maybeShowGuide();
    }

    private async prepareResults(): Promise<void> {
        await Promise.all([this.views.loadOne('UIResultModal'), this.assets.load(['heroWin', 'heroLose'])]);
    }

    private async showResultModal(showNext: boolean, result: ResultAnimation): Promise<void> {
        const state = this.state;
        try {
            await Promise.all([this.views.loadOne('UIResultModal'), this.assets.load([result === 'win' ? 'heroWin' : 'heroLose'])]);
        } catch (error) {
            if (this.state === state) this.gameLogic?.setMessage('结算加载失败，请重试');
            console.error(error);
            return;
        }
        if (!this.isValid || this.state !== state || this.isTransitioning) return;
        this.closeModal();
        const root = this.views.show('UIResultModal', this.screenWidth, this.screenHeight);
        const ui = new ResultModalUI(root);
        root.addComponent(BlockInputEvents);
        ui.content.getChildByName('ModalShade')!.getComponent(UITransform)!.setContentSize(this.screenWidth, this.screenHeight);
        ui.hero.spriteFrame = this.assets.get(result === 'win' ? 'heroWin' : 'heroLose');
        new ResultModalLogic(ui, {
            onHome: () => this.goHome(),
            onReplay: () => void this.resetLevel(),
            onNext: () => {
                if (this.progressTracking) void this.goNextLevel();
                else {
                    this.closeModal();
                    void this.undoPlaytestMove();
                }
            },
        }).bind(showNext || !this.progressTracking, result);
        if (!this.progressTracking) ui.nextButton.getComponent(Sprite)!.spriteFrame = this.assets.get('undoButton');
    }

    private closeModal(): void {
        this.views.close(UiLayerLevel.Pop);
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
        if (!this.progressTracking || !this.state || !this.board) return;
        const levelNumber = this.currentLevel + 1;
        const guide = this.guides.find((candidate) => candidate.level === levelNumber);
        if (!guide || this.seenGuideLevels.has(levelNumber)) return;

        let highlightNode: Node | null = null;
        if (guide.highlight.type === 'cell') {
            if (guide.highlight.row >= this.state.rows || guide.highlight.col >= this.state.cols) return;
        } else {
            highlightNode = this.board.resolveGuideTarget(guide.highlight.name);
            if (!highlightNode) return;
        }

        const layerRoot = this.views.getLayerRoot(UiLayerLevel.Guide);
        const root = this.views.show('UIGuide', this.screenWidth, this.screenHeight);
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
        if (!this.guideLogic.bind(guide, this.state, this.board, layerRoot, highlightNode)) {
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
        this.views.close(UiLayerLevel.Guide);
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
        this.gameLogic.updateHud(this.state, --this.moves);
        this.isMoving = false;
        this.updateUndoButton();
    }

    private async openEditor(): Promise<void> {
        if (this.isTransitioning || !this.levels.length || this.maxCompletedLevels < this.levels.length) return;
        this.isTransitioning = true;
        this.mainLogic?.setStatus('正在打开编辑器…');
        try {
            const palette = EDITOR_GROUPS.map(group => group.tools.map(tool => tool.id));
            await Promise.all([
                this.views.loadOne('UIEditor'),
                this.assets.loadBoard(palette, this.currentLevel),
                this.assets.load(['undoButton']),
            ]);
        } catch (error) {
            console.error(error);
            this.mainLogic?.setStatus('编辑器加载失败，请重试');
            return;
        } finally {
            this.isTransitioning = false;
        }
        if (this.isValid) this.showEditorScreen();
    }

    private showEditorScreen(): void {
        if (this.isMoving || this.isTransitioning) return;
        const root = this.showView('UIEditor');
        const ui = new EditorScreenUI(root);
        const actions = {
            onHome: () => this.showStartScreen(),
            onPlay: (level: LevelDefinition) => void this.playEditorLevel(level),
            onRebuild: () => this.showEditorScreen(),
            scheduleOnce: (callback: () => void, delay?: number) => this.scheduleOnce(callback, delay),
            isEditorActive: () => this.views.currentViewName === 'UIEditor',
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
