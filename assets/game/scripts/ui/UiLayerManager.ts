import { instantiate, Node, Prefab, UITransform } from 'cc';
import { UiLayerLevel, UI_LAYER_ORDER } from './core/UiLayerLevel';

/**
 * 按场景分层节点挂载 UI 预制体。
 * 一级界面互斥；关闭某层时可选择同时关闭更高层。
 * 持久节点（如场景内 UIMain）关闭时只隐藏，不销毁。
 */
export class UiLayerManager {
    private readonly currents = new Map<UiLayerLevel, Node>();
    private readonly persistents = new Set<Node>();

    public constructor(private readonly layers: Record<UiLayerLevel, Node>) {}

    public getLayerRoot(level: UiLayerLevel): Node {
        const root = this.layers[level];
        if (!root?.isValid) throw new Error(`Missing UI layer node for level ${level}`);
        return root;
    }

    public registerPersistent(node: Node): void {
        this.persistents.add(node);
    }

    public isPersistent(node: Node | null | undefined): boolean {
        return !!node && this.persistents.has(node);
    }

    public showPersistent(
        level: UiLayerLevel,
        node: Node,
        width: number,
        height: number,
        name?: string,
    ): Node {
        const current = this.currents.get(level);
        // 同一常驻节点已显示时，避免先隐藏再显示造成闪屏。
        if (current === node && node.active) {
            if (name) node.name = name;
            const transform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
            transform.setContentSize(width, height);
            node.getChildByName('PrefabContent')?.setScale(1, 1, 1);
            return node;
        }
        this.close(level);
        this.persistents.add(node);
        if (name) node.name = name;
        const parent = this.getLayerRoot(level);
        if (node.parent !== parent) parent.addChild(node);
        node.active = true;
        node.setPosition(0, 0, 0);
        const transform = node.getComponent(UITransform) ?? node.addComponent(UITransform);
        transform.setContentSize(width, height);
        node.getChildByName('PrefabContent')?.setScale(1, 1, 1);
        this.currents.set(level, node);
        return node;
    }

    public showPrefab(
        level: UiLayerLevel,
        prefab: Prefab,
        width: number,
        height: number,
        name?: string,
    ): Node {
        this.close(level);
        const parent = this.getLayerRoot(level);
        const current = instantiate(prefab);
        if (name) current.name = name;
        parent.addChild(current);
        current.setPosition(0, 0, 0);
        const transform = current.getComponent(UITransform) ?? current.addComponent(UITransform);
        transform.setContentSize(width, height);
        current.getChildByName('PrefabContent')?.setScale(1, 1, 1);
        this.currents.set(level, current);
        return current;
    }

    public close(level: UiLayerLevel): void {
        const current = this.currents.get(level);
        if (current?.isValid) {
            current.active = false;
            if (!this.persistents.has(current)) {
                current.destroy();
            }
        }
        this.currents.delete(level);
    }

    /** 关闭指定层级及其以上的所有 UI。 */
    public closeFrom(level: UiLayerLevel): void {
        for (const candidate of UI_LAYER_ORDER) {
            if (candidate >= level) this.close(candidate);
        }
    }

    public getCurrentName(level: UiLayerLevel): string | null {
        return this.currents.get(level)?.name ?? null;
    }

    public get currentViewName(): string | null {
        return this.getCurrentName(UiLayerLevel.View);
    }
}
