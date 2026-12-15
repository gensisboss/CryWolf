import { Node, Prefab, resources } from 'cc';
import { UiLayerLevel } from './core/UiLayerLevel';
import { UiLayerManager } from './UiLayerManager';

/** 界面键：新增界面时在 VIEW_CATALOG 登记路径与层级即可，无需改 GameApp 挂载。 */
export type ViewKey = 'UIMain' | 'UIGame' | 'UIEditor' | 'UIGuide' | 'UIResultModal' | (string & {});

interface ViewDefinition {
    /** resources 路径；场景常驻界面可省略。 */
    path?: string;
    layer: UiLayerLevel;
    /** 常驻节点：关闭时只隐藏不销毁（如主界面）。 */
    persistent?: boolean;
    /** 已在 Main 场景中放置，启动时不再 resources.load / instantiate。 */
    sceneResident?: boolean;
}

const VIEW_CATALOG: Record<string, ViewDefinition> = {
    UIMain: { layer: UiLayerLevel.View, persistent: true, sceneResident: true },
    UIGame: { path: 'ui/screens/UIGame', layer: UiLayerLevel.View },
    UIEditor: { path: 'ui/screens/UIEditor', layer: UiLayerLevel.View },
    UIGuide: { path: 'ui/screens/UIGuide', layer: UiLayerLevel.Guide },
    UIResultModal: { path: 'ui/popups/UIResultModal', layer: UiLayerLevel.Pop },
};

/**
 * 统一管理界面预制体加载与显隐。
 * GameApp 只依赖 ViewKey，不直接引用 Prefab。
 */
export class ViewManager {
    private readonly layers: UiLayerManager;
    private readonly catalog: Record<string, ViewDefinition> = { ...VIEW_CATALOG };
    private readonly prefabs = new Map<string, Prefab>();
    private mainRoot: Node | null = null;

    public constructor(layers: Record<UiLayerLevel, Node>) {
        this.layers = new UiLayerManager(layers);
    }

    public get currentViewName(): string | null {
        return this.layers.currentViewName;
    }

    public getLayerRoot(level: UiLayerLevel): Node {
        return this.layers.getLayerRoot(level);
    }

    public isPersistent(node: Node | null | undefined): boolean {
        return this.layers.isPersistent(node);
    }

    public async load(): Promise<void> {
        const keys = Object.keys(this.catalog).filter((key) => {
            const def = this.catalog[key];
            return !!def.path && !def.sceneResident && key !== 'UIResultModal' && key !== 'UIEditor';
        });
        await Promise.all(keys.map((key) => this.loadOne(key)));
    }

    /** 启动最早阶段绑定并显示场景内 UIMain，避免加载期间空白闪屏。 */
    public prepareMainScreen(width: number, height: number): Node {
        this.bindMainScreen();
        return this.layers.showPersistent(
            UiLayerLevel.View,
            this.requireMainScreen(),
            width,
            height,
            'UIMain',
        );
    }

    /** 登记新界面后可再调用 loadOne。 */
    public register(key: string, definition: ViewDefinition): void {
        this.catalog[key] = definition;
    }

    public async loadOne(key: string): Promise<void> {
        const def = this.catalog[key];
        if (!def) throw new Error(`Unknown view: ${key}`);
        if (def.sceneResident || !def.path) return;
        if (this.prefabs.has(key)) return;
        const prefab = await new Promise<Prefab>((resolve, reject) => {
            resources.load(def.path!, Prefab, (error, asset) => {
                if (error || !asset) {
                    reject(error ?? new Error(`Missing view prefab: ${def.path}`));
                    return;
                }
                resolve(asset);
            });
        });
        this.prefabs.set(key, prefab);
    }

    public show(key: ViewKey, width: number, height: number): Node {
        const def = this.catalog[key];
        if (!def) throw new Error(`Unknown view: ${key}`);
        if (def.layer === UiLayerLevel.View) {
            this.layers.closeFrom(UiLayerLevel.Pop);
        }
        if (def.persistent || def.sceneResident) {
            return this.layers.showPersistent(def.layer, this.requireMainScreen(), width, height, key);
        }
        const prefab = this.requirePrefab(key);
        return this.layers.showPrefab(def.layer, prefab, width, height, key);
    }

    public close(level: UiLayerLevel): void {
        this.layers.close(level);
    }

    public closeFrom(level: UiLayerLevel): void {
        this.layers.closeFrom(level);
    }

    private requirePrefab(key: string): Prefab {
        const prefab = this.prefabs.get(key);
        if (!prefab) throw new Error(`View prefab not loaded: ${key}`);
        return prefab;
    }

    /** 只绑定场景里已有的 UIMain，保持其当前显隐，不强制隐藏。 */
    private bindMainScreen(): void {
        const viewRoot = this.layers.getLayerRoot(UiLayerLevel.View);
        const main = this.mainRoot?.isValid ? this.mainRoot : viewRoot.getChildByName('UIMain');
        if (!main?.isValid) {
            throw new Error('Main scene is missing UIMain under View');
        }
        if (main.parent !== viewRoot) viewRoot.addChild(main);
        this.mainRoot = main;
        this.layers.registerPersistent(main);
    }

    private requireMainScreen(): Node {
        if (!this.mainRoot?.isValid) this.bindMainScreen();
        if (!this.mainRoot?.isValid) throw new Error('Main scene is missing UIMain under View');
        return this.mainRoot;
    }
}
