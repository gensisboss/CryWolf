import { game, instantiate, Node, Prefab, Rect, resources, Size, Sprite, SpriteFrame, UIOpacity, UITransform } from 'cc';
import { getTileKind, TileKind } from '../../domain/EntityCatalog';
import { AssetCatalog } from '../../presentation/AssetCatalog';
import { createSprite, createUiNode } from '../UiFactory';
import { BoardItemUI } from './BoardItemUI';
import { BoardItemLogic } from './BoardItemLogic';

const ITEM_PREFAB_PATHS: Record<Exclude<TileKind, 'clear'>, string> = {
    sheep: 'ui/items/ItemSheep',
    wolf: 'ui/items/ItemWolf',
    obstacle: 'ui/items/ItemObstacle',
    trap: 'ui/items/ItemTrap',
    village: 'ui/items/ItemVillage',
    box: 'ui/items/ItemBox',
};

export class BoardItemFactory {
    private readonly prefabs = new Map<Exclude<TileKind, 'clear'>, Prefab>();

    public constructor(private readonly assets: AssetCatalog) {}

    public async load(): Promise<void> {
        const kinds = Object.keys(ITEM_PREFAB_PATHS) as Array<Exclude<TileKind, 'clear'>>;
        await Promise.all(kinds.map((kind) => new Promise<void>((resolve) => {
            resources.load(ITEM_PREFAB_PATHS[kind], Prefab, (error, prefab) => {
                if (!error && prefab) this.prefabs.set(kind, prefab);
                else console.warn(`[BoardItemFactory] optional prefab missing: ${ITEM_PREFAB_PATHS[kind]}`, error);
                resolve();
            });
        })));
    }

    public spawn(
        parent: Node,
        tileId: number,
        name: string,
        width: number,
        height: number,
        x: number,
        y: number,
    ): Node | null {
        const kind = getTileKind(tileId);
        if (kind === 'clear') return null;
        const frame = this.assets.forTile(tileId);
        if (!frame) return null;
        return this.spawnWithFrame(parent, kind, frame, name, width, height, x, y);
    }

    public spawnWithFrame(
        parent: Node,
        kind: Exclude<TileKind, 'clear'>,
        frame: SpriteFrame,
        name: string,
        width: number,
        height: number,
        x: number,
        y: number,
    ): Node | null {
        const root = this.createItemRoot(parent, kind);
        const ui = new BoardItemUI(root);
        new BoardItemLogic(ui).apply(frame, width, height, x, y, name);
        if (kind === 'obstacle' && (frame === this.assets.get('obstacle') ||
            frame === this.assets.get('summerPond') || frame === this.assets.get('autumnPond'))) {
            this.addWaves(root, width, height);
        }
        return root;
    }

    private addWaves(root: Node, width: number, height: number): void {
        const texture = this.assets.get('waves').texture;
        const period = texture.width / 2;
        const frame = new SpriteFrame();
        frame.packable = false;
        frame.texture = texture;
        frame.originalSize = new Size(period, texture.height);
        const window = new Rect(0, 0, period, texture.height);
        frame.rect = window;
        const sprite = createSprite(root, 'Waves', frame, width, height).getComponent(Sprite)!;
        // Shared clock keeps adjacent cells in phase, including after undo.
        sprite.schedule(() => {
            window.x = (game.totalTime % 8500) / 8500 * period;
            frame.rect = window;
            sprite.markForUpdateRenderData();
        });
        root.once(Node.EventType.NODE_DESTROYED, () => frame.destroy());
    }

    private createItemRoot(parent: Node, kind: Exclude<TileKind, 'clear'>): Node {
        const prefab = this.prefabs.get(kind);
        if (prefab) {
            const root = instantiate(prefab);
            parent.addChild(root);
            return root;
        }
        const root = createUiNode(parent, kind, 1, 1);
        if (!root.getComponent(UIOpacity)) root.addComponent(UIOpacity);
        const icon = createUiNode(root, 'Icon', 1, 1);
        const sprite = icon.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        root.getComponent(UITransform)?.setContentSize(1, 1);
        return root;
    }
}
