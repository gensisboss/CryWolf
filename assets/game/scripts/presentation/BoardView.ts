import {
    Color,
    EventKeyboard,
    EventTouch,
    Graphics,
    input,
    Input,
    KeyCode,
    Node,
    tween,
    UITransform,
    UIOpacity,
    Vec2,
    Vec3,
} from 'cc';
import { getTileKind, getVariantIndex } from '../domain/EntityCatalog';
import { Direction, Entity, GameState, TurnResolution } from '../domain/GameTypes';
import { chooseFollowSheep, viewportAround, VIEWPORT_SIZE } from '../domain/ViewportRules';
import { AssetCatalog } from './AssetCatalog';
import { BoardItemFactory } from '../ui/items/BoardItemFactory';
import { createPanel, createSprite, createUiNode, drawPanel } from '../ui/UiFactory';

export const MAX_VISIBLE_CELLS = VIEWPORT_SIZE;
const BOARD_RENDER_SCALE = 1.5;

const KEY_DIRECTIONS: Partial<Record<KeyCode, Direction>> = {
    [KeyCode.ARROW_UP]: 'up',
    [KeyCode.ARROW_DOWN]: 'down',
    [KeyCode.ARROW_LEFT]: 'left',
    [KeyCode.ARROW_RIGHT]: 'right',
};

interface BoardViewOptions {
    width: number;
    height: number;
    onSwipe?: (direction: Direction) => void;
    onCellPress?: (row: number, col: number) => void;
    editorMode?: boolean;
}

export class BoardView {
    private readonly frame: Node;
    private readonly content: Node;
    private readonly border: Node;
    private readonly actorNodes = new Map<string, Node>();
    private readonly cellNodes = new Map<string, Node>();
    private readonly trapNodes = new Map<string, Node>();
    private boardPanel: Node | null = null;
    private touchStart: Vec2 | null = null;
    private state: GameState | null = null;
    private cellSize = 44;
    private gap = 3;
    private boardWidth = 0;
    private boardHeight = 0;
    private cameraOffset = new Vec3(0, 0, 0);
    private cameraPanStart: Vec2 | null = null;
    private cameraPanOrigin: Vec3 | null = null;
    private cameraPanning = false;
    private cameraPanConsumed = false;
    private keyboardBound = false;

    public constructor(
        parent: Node,
        private readonly assets: AssetCatalog,
        private readonly items: BoardItemFactory,
        private readonly options: BoardViewOptions,
    ) {
        this.frame = createUiNode(parent, 'BoardFrame', options.width, options.height);
        this.border = createUiNode(this.frame, 'BoardFrameBorder', options.width, options.height);
        this.content = createUiNode(this.frame, 'BoardWorldRoot', options.width - 16, options.height - 16);
        this.border.setSiblingIndex(this.content.getSiblingIndex() + 1);
        this.bindInput();
    }

    public render(state: GameState): void {
        this.state = state;
        this.content.destroyAllChildren();
        this.actorNodes.clear();
        this.cellNodes.clear();
        this.trapNodes.clear();

        const limit = this.options.editorMode ? 10 : MAX_VISIBLE_CELLS;
        const sizingRows = Math.min(limit, state.rows);
        const sizingCols = Math.min(limit, state.cols);
        this.gap = Math.max(sizingRows, sizingCols) > 7 ? 1 : 2;
        this.cellSize = Math.floor(Math.min(
            58 * BOARD_RENDER_SCALE,
            (this.options.width - 20 - this.gap * (sizingCols - 1)) / sizingCols,
            (this.options.height - 20 - this.gap * (sizingRows - 1)) / sizingRows,
        ));

        const boardWidth = state.cols * this.cellSize + (state.cols - 1) * this.gap + 16;
        const boardHeight = state.rows * this.cellSize + (state.rows - 1) * this.gap + 16;
        this.boardWidth = boardWidth;
        this.boardHeight = boardHeight;
        const scrolling = !this.options.editorMode && Math.max(state.rows, state.cols) > limit;
        if (scrolling) {
            const span = limit * (this.cellSize + this.gap) - this.gap;
            this.frame.parent!.getComponent(UITransform)!.setContentSize(
                state.cols > limit ? span : boardWidth - 16,
                state.rows > limit ? span : boardHeight - 16,
            );
            const sheep = chooseFollowSheep(state);
            if (sheep) this.cameraOffset = this.followOffset(sheep.row, sheep.col, state);
        }
        this.frame.getComponent(UITransform)!.setContentSize(boardWidth, boardHeight);
        this.content.getComponent(UITransform)!.setContentSize(boardWidth, boardHeight);
        // Keep the rim outside the moving map and its clipping mask.
        const viewport = this.frame.parent!;
        const size = viewport.getComponent(UITransform)!;
        const rimWidth = scrolling ? size.width + 16 : boardWidth;
        const rimHeight = scrolling ? size.height + 16 : boardHeight;
        this.border.setParent(scrolling ? viewport.parent : this.frame);
        this.border.getComponent(UITransform)!.setContentSize(rimWidth, rimHeight);
        drawPanel(this.border, rimWidth - 2, rimHeight - 2, {
            fill: new Color(0, 0, 0, 0),
            stroke: new Color(91, 52, 39),
            lineWidth: 2.5,
            radius: 8,
        });
        const mapWidth = boardWidth;
        const mapHeight = boardHeight;
        const boardPanel = createUiNode(this.content, 'BoardPanel', mapWidth, mapHeight);
        const mapBase = createPanel(boardPanel, 'MapBase', mapWidth, mapHeight, 0, 0, {
            fill: new Color(125, 168, 86),
            stroke: new Color(85, 59, 40),
            lineWidth: 2,
            radius: 8,
        });
        this.decorateMapBase(scrolling ? this.border : mapBase, rimWidth, rimHeight);
        this.boardPanel = boardPanel;

        const trapByCell = new Map(state.traps.map((entity) => [this.positionKey(entity.row, entity.col), entity]));
        const villageByCell = new Map(state.villages.map((entity) => [this.positionKey(entity.row, entity.col), entity]));

        for (let row = 0; row < state.rows; row += 1) {
            for (let col = 0; col < state.cols; col += 1) {
                const key = this.positionKey(row, col);
                const trap = trapByCell.get(key);
                const village = villageByCell.get(key);
                const position = this.positionFor(row, col, state);
                const cell = createUiNode(boardPanel, `Cell-${row}-${col}`, this.cellSize, this.cellSize, position.x, position.y);
                this.createGrassTile(cell, row, col);
                this.cellNodes.set(key, cell);
                if (this.options.onCellPress) {
                    cell.on(Node.EventType.TOUCH_END, (event: EventTouch) => {
                        event.propagationStopped = true;
                        if (this.cameraPanning || this.cameraPanConsumed) return;
                        this.options.onCellPress?.(row, col);
                    });
                }

                const terrain = trap ?? village;
                if (this.options.editorMode) {
                    const tileId = state.level.map[row]?.[col] ?? 0;
                    if (tileId !== 0) this.createEditorCellArt(cell, tileId);
                } else if (terrain) {
                    const icon = this.items.spawn(
                        cell,
                        terrain.id,
                        `Terrain-${terrain.id}`,
                        this.cellSize * 0.9,
                        this.cellSize * 0.9,
                        0,
                        0,
                    );
                    if (trap && icon) this.trapNodes.set(key, icon);
                }
            }
        }

        if (!this.options.editorMode) {
            for (const entity of [...state.obstacles, ...state.boxes, ...state.sheep, ...state.wolves]) {
                this.createActor(boardPanel, entity, state);
            }
        }
        this.updateCameraPosition();
    }

    public center(): void {
        this.cameraOffset = new Vec3();
        this.updateCameraPosition();
    }

    public focusCell(row: number, col: number, state: GameState): void {
        this.cameraOffset = this.positionFor(row, col, state).negative();
        this.updateCameraPosition();
    }

    public async animateTurn(resolution: TurnResolution, onLanding: () => void): Promise<void> {
        if (!this.state) return;
        const state = this.state;
        const distance = Math.max(0, ...resolution.movements.map(({ from, to }) =>
            Math.abs(from.row - to.row) + Math.abs(from.col - to.col)));
        const duration = Math.min(0.34, 0.12 + distance * 0.033);
        const phaseOne = resolution.movements.flatMap((movement) => {
            const node = this.actorNodes.get(movement.key);
            if (!node || (movement.to.row === movement.from.row && movement.to.col === movement.from.col)) return [];
            const horizontal = movement.to.col !== movement.from.col;
            const stretch = horizontal ? new Vec3(1.1, 0.91, 1) : new Vec3(0.91, 1.1, 1);
            tween(node).to(duration * 0.45, { scale: stretch }).to(duration * 0.55, { scale: Vec3.ONE }).start();
            return [this.tweenPosition(node, this.positionFor(movement.to.row, movement.to.col, state), duration)];
        });
        if (Math.max(state.rows, state.cols) > MAX_VISIBLE_CELLS && !this.cameraPanning) {
            const sheep = chooseFollowSheep(resolution.state, resolution) ?? chooseFollowSheep(state, resolution);
            const move = resolution.movements.find(item => item.key === sheep?.key);
            if (move && (move.from.row !== move.to.row || move.from.col !== move.to.col)) {
                const target = this.followOffset(move.to.row, move.to.col, state);
                phaseOne.push(this.tweenPosition(this.frame, target, duration).then(() => {
                    this.cameraOffset = target;
                }));
            }
        }
        await Promise.all(phaseOne);
        onLanding();

        const effects: Array<Promise<void>> = [];
        resolution.events.escaped.forEach((key) => {
            const node = this.actorNodes.get(key);
            if (node) effects.push(this.tweenEnterVillage(node));
        });
        const trapped = new Set([...resolution.events.trappedSheep, ...resolution.events.trappedWolves]);
        resolution.movements.forEach(({ key, to }) => {
            if (!trapped.has(key)) return;
            const node = this.actorNodes.get(key);
            const trap = this.trapNodes.get(this.positionKey(to.row, to.col));
            if (node) effects.push(this.tweenTrapDeath(node, trap));
        });

        resolution.events.attacks.forEach((attack) => {
            const wolf = this.actorNodes.get(attack.wolfKey);
            const sheep = this.actorNodes.get(attack.targetKey);
            if (wolf && sheep) {
                effects.push(this.tweenWolfAttack(
                    wolf,
                    sheep,
                    this.positionFor(attack.to.row, attack.to.col, this.state!),
                ));
            } else if (sheep) {
                effects.push(this.tweenDisappear(sheep, 0.22));
            }
        });
        await Promise.all(effects);
        const { escaped, trappedSheep, trappedWolves, eaten } = resolution.events;
        for (const key of [...escaped, ...trappedSheep, ...trappedWolves, ...eaten]) {
            this.actorNodes.get(key)?.destroy();
            this.actorNodes.delete(key);
        }
        for (const [key, icon] of this.trapNodes) {
            if (resolution.state.traps.some(t => this.positionKey(t.row, t.col) === key)) continue;
            icon.destroy();
            this.trapNodes.delete(key);
        }
        this.state = resolution.state;
        this.updateRenderedPositions(this.state);
    }

    private updateRenderedPositions(state: GameState): void {
        for (const entity of [...state.obstacles, ...state.boxes, ...state.sheep, ...state.wolves]) {
            this.actorNodes.get(entity.key)?.setPosition(this.positionFor(entity.row, entity.col, state));
        }
        this.updateCameraPosition();
    }

    private updateCameraPosition(): void {
        this.cameraOffset = this.clampCameraOffset(this.cameraOffset);
        this.frame.setPosition(this.cameraOffset);
        this.boardPanel?.setPosition(0, 0, 0);
    }

    private decorateMapBase(node: Node, width: number, height: number): void {
        const graphics = node.getComponent(Graphics);
        if (!graphics) return;
        for (const [inset, thickness, color] of [
            [4, 5, new Color(208, 133, 63)],
            [3, 1.5, new Color(255, 218, 130)],
            [7, 2, new Color(96, 70, 40)],
        ] as const) {
            graphics.strokeColor = color;
            graphics.lineWidth = thickness;
            graphics.roundRect(-width / 2 + inset, -height / 2 + inset,
                width - inset * 2, height - inset * 2, Math.max(1, 8 - inset));
            graphics.stroke();
        }
        graphics.fillColor = new Color(255, 234, 159);
        for (const x of [-1, 1]) for (const y of [-1, 1]) {
            graphics.circle(x * (width / 2 - 5), y * (height / 2 - 5), 1.6);
            graphics.fill();
        }
    }

    public async animateRestore(target: GameState): Promise<void> {
        if (!this.state) return;
        const targetEntities = new Map(
            [...target.sheep, ...target.wolves, ...target.obstacles, ...target.boxes].map((entity) => [entity.key, entity]),
        );
        const restoredKeys = [...targetEntities.keys()].filter((key) => !this.actorNodes.has(key));
        const moves: Array<Promise<void>> = [];
        this.actorNodes.forEach((node, key) => {
            const targetEntity = targetEntities.get(key);
            if (targetEntity) {
                moves.push(this.tweenPosition(node, this.positionFor(targetEntity.row, targetEntity.col, target), 0.28));
            } else {
                moves.push(this.tweenDisappear(node, 0.22));
            }
        });
        await Promise.all(moves);
        this.render(target);

        const fades = restoredKeys.flatMap((key) => {
            const node = this.actorNodes.get(key);
            if (!node) return [];
            const opacity = node.getComponent(UIOpacity) ?? node.addComponent(UIOpacity);
            opacity.opacity = 0;
            node.setScale(0.85, 0.85, 1);
            return [new Promise<void>((resolve) => {
                tween(opacity).to(0.22, { opacity: 255 }).start();
                tween(node).to(0.22, { scale: Vec3.ONE }).call(() => resolve()).start();
            })];
        });
        await Promise.all(fades);
    }

    public getCellWorldPosition(row: number, col: number): Vec3 | null {
        const node = this.cellNodes.get(this.positionKey(row, col));
        return node ? node.getWorldPosition(new Vec3()) : null;
    }

    public getCellSize(): number {
        return this.cellSize;
    }

    public getMinimapNode(): Node | null {
        return null;
    }

    public resolveGuideTarget(name: string): Node | null {
        return null;
    }

    public updateEditorCell(row: number, col: number, id: number, state: GameState): void {
        if (!this.options.editorMode) return;
        this.state = state;
        const cell = this.cellNodes.get(this.positionKey(row, col));
        if (!cell) return;
        cell.getChildByName('EditorCellArt')?.destroy();
        if (id !== 0) this.createEditorCellArt(cell, id);
    }

    private createGrassTile(cell: Node, row: number, col: number): void {
        const size = this.cellSize;
        createSprite(cell, 'GrassTile', this.assets.grassForCell(row, col), size, size);
    }

    private createEditorCellArt(cell: Node, id: number): void {
        let size = this.cellSize * 0.9;
        if (this.isFullCellObstacle(id)) size = this.cellSize;
        else if (getTileKind(id) === 'obstacle' && getVariantIndex(id) === 1) size = this.cellSize * 0.95;
        this.items.spawn(cell, id, 'EditorCellArt', size, size, 0, 0);
    }

    private isFullCellObstacle(id: number): boolean {
        // 仅水地块铺满格子
        return getTileKind(id) === 'obstacle' && getVariantIndex(id) === 0;
    }

    private createActor(parent: Node, entity: Entity, state: GameState): void {
        const position = this.positionFor(entity.row, entity.col, state);
        const size = this.actorSize(entity);
        const node = this.items.spawn(
            parent,
            entity.id,
            `Actor-${entity.key}`,
            size,
            size,
            position.x,
            position.y,
        );
        if (!node) return;
        this.actorNodes.set(entity.key, node);
    }

    private actorSize(entity: Entity): number {
        // 仅水地块铺满格子；树丛略放大；其他障碍/箱子略缩小以便露出格线。
        if (entity.kind === 'obstacle' && getVariantIndex(entity.id) === 0) return this.cellSize;
        if (entity.kind === 'obstacle' && getVariantIndex(entity.id) === 1) return this.cellSize * 0.95;
        if (entity.kind === 'obstacle' || entity.kind === 'box') return this.cellSize * 0.86;
        return this.cellSize * 0.9;
    }

    public dispose(): void {
        if (!this.keyboardBound) return;
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        this.keyboardBound = false;
    }

    private followOffset(row: number, col: number, state: GameState): Vec3 {
        const origin = viewportAround({ row, col }, state.rows, state.cols);
        const stride = this.cellSize + this.gap;
        return new Vec3(
            (Math.max(0, state.cols - MAX_VISIBLE_CELLS) / 2 - origin.col) * stride,
            (origin.row - Math.max(0, state.rows - MAX_VISIBLE_CELLS) / 2) * stride,
            0,
        );
    }

    private clampCameraOffset(offset: Vec3): Vec3 {
        const host = this.frame.parent!.getComponent(UITransform)!;
        const padding = this.options.editorMode ? 0 : 16;
        const maxX = Math.max(0, (this.boardWidth - padding - host.width) / 2);
        const maxY = Math.max(0, (this.boardHeight - padding - host.height) / 2);
        return new Vec3(
            Math.max(-maxX, Math.min(maxX, offset.x)),
            Math.max(-maxY, Math.min(maxY, offset.y)),
            0,
        );
    }

    private touchCenter(event: EventTouch): Vec2 | null {
        const touches = event.getAllTouches();
        if (touches.length < 2) return null;
        const first = touches[0].getUILocation();
        const second = touches[1].getUILocation();
        return new Vec2((first.x + second.x) / 2, (first.y + second.y) / 2);
    }

    private startCameraPan(event: EventTouch): boolean {
        const center = this.touchCenter(event);
        if (!center) return false;
        this.cameraPanStart = center;
        this.cameraPanOrigin = this.cameraOffset.clone();
        this.cameraPanning = true;
        this.cameraPanConsumed = true;
        this.touchStart = null;
        event.propagationStopped = true;
        return true;
    }

    private updateCameraPan(event: EventTouch): boolean {
        if (!this.cameraPanning || !this.cameraPanStart || !this.cameraPanOrigin) return false;
        const center = this.touchCenter(event);
        if (!center) {
            this.cameraPanning = false;
            return true;
        }
        const scale = this.frame.worldScale;
        this.cameraOffset = this.clampCameraOffset(new Vec3(
            this.cameraPanOrigin.x + (center.x - this.cameraPanStart.x) / scale.x,
            this.cameraPanOrigin.y + (center.y - this.cameraPanStart.y) / scale.y,
            0,
        ));
        this.frame.setPosition(this.cameraOffset);
        event.propagationStopped = true;
        return true;
    }

    private endCameraPan(): void {
        this.cameraPanning = false;
        this.cameraPanConsumed = false;
        this.cameraPanStart = null;
        this.cameraPanOrigin = null;
        this.touchStart = null;
    }

    private bindInput(): void {
        const surface = this.frame.parent!;
        surface.on(Node.EventType.TOUCH_START, (event: EventTouch) => {
            if (this.startCameraPan(event)) return;
            this.endCameraPan();
            if (!this.options.onSwipe) return;
            this.touchStart = event.getUILocation();
        });
        surface.on(Node.EventType.TOUCH_MOVE, (event: EventTouch) => {
            if (this.updateCameraPan(event)) return;
            this.startCameraPan(event);
        });
        const finishSwipe = (event: EventTouch): void => {
            if (this.cameraPanning || this.cameraPanConsumed) {
                // Keep both releases consumed until a fresh single-touch gesture begins.
                this.cameraPanning = false;
                return;
            }
            if (!this.options.onSwipe) return;
            if (!this.touchStart) return;
            const end = event.getUILocation();
            const dx = end.x - this.touchStart.x;
            const dy = end.y - this.touchStart.y;
            this.touchStart = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
            const direction: Direction = Math.abs(dx) > Math.abs(dy)
                ? (dx > 0 ? 'right' : 'left')
                : (dy > 0 ? 'up' : 'down');
            this.options.onSwipe?.(direction);
        };
        surface.on(Node.EventType.TOUCH_END, finishSwipe);
        surface.on(Node.EventType.TOUCH_CANCEL, finishSwipe);
        if (this.options.onSwipe) {
            input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
            this.keyboardBound = true;
        }
    }

    private onKeyDown(event: EventKeyboard): void {
        const direction = KEY_DIRECTIONS[event.keyCode];
        if (!direction) return;
        this.options.onSwipe?.(direction);
    }

    private positionFor(row: number, col: number, state: GameState): Vec3 {
        const stride = this.cellSize + this.gap;
        return new Vec3(
            (col - (state.cols - 1) / 2) * stride,
            ((state.rows - 1) / 2 - row) * stride,
            0,
        );
    }

    private positionKey(row: number, col: number): string {
        return `${row},${col}`;
    }

    private tweenPosition(node: Node, position: Vec3, duration: number): Promise<void> {
        return new Promise((resolve) => {
            tween(node).to(duration, { position }, { easing: 'cubicOut' }).call(() => resolve()).start();
        });
    }

    private tweenDisappear(node: Node, duration: number): Promise<void> {
        const opacity = node.getComponent(UIOpacity) ?? node.addComponent(UIOpacity);
        return new Promise((resolve) => {
            tween(opacity).to(duration, { opacity: 0 }).start();
            tween(node)
                .to(duration, { scale: new Vec3(0.2, 0.2, 1) }, { easing: 'cubicIn' })
                .call(() => resolve())
                .start();
        });
    }

    private tweenEnterVillage(node: Node): Promise<void> {
        const opacity = node.getComponent(UIOpacity) ?? node.addComponent(UIOpacity);
        const start = node.position.clone();
        return new Promise((resolve) => {
            tween(node)
                .to(0.12, {
                    position: new Vec3(start.x, start.y + this.cellSize * 0.18, 0),
                    scale: new Vec3(1.12, 1.12, 1),
                }, { easing: 'quadOut' })
                .to(0.24, {
                    position: new Vec3(start.x, start.y - this.cellSize * 0.08, 0),
                    scale: new Vec3(0.12, 0.12, 1),
                }, { easing: 'quadIn' })
                .call(() => resolve())
                .start();
            tween(opacity).delay(0.14).to(0.22, { opacity: 0 }).start();
        });
    }

    private tweenTrapDeath(node: Node, trap?: Node): Promise<void> {
        if (!trap) return this.tweenDisappear(node, 0.3);
        // Lift the trap above adjacent grass, keeping the shrinking actor in front.
        trap.setParent(node.parent, true);
        node.setSiblingIndex(-1);
        return new Promise((resolve) => {
            tween(node)
                .to(0.19, { scale: new Vec3(0.54, 0.54, 1) }, { easing: 'quadIn' })
                .to(0.12, { scale: new Vec3(0, 0, 1) }, { easing: 'quadIn' })
                .start();
            tween(trap)
                .to(0.19, { scale: new Vec3(1.38, 1.38, 1) }, { easing: 'quadOut' })
                .to(0.12, { scale: new Vec3(1.12, 0.86, 1) }, { easing: 'quadIn' })
                .to(0.16, { scale: new Vec3(0, 0, 1) }, { easing: 'quadIn' })
                .call(() => resolve())
                .start();
        });
    }

    private tweenWolfAttack(wolf: Node, sheep: Node, target: Vec3): Promise<void> {
        const sheepOpacity = sheep.getComponent(UIOpacity) ?? sheep.addComponent(UIOpacity);
        const wolfStart = wolf.position.clone();
        const sheepStart = sheep.position.clone();
        const recoil = new Vec3(
            wolfStart.x + (wolfStart.x - target.x) * 0.18,
            wolfStart.y + (wolfStart.y - target.y) * 0.18,
            0,
        );
        return new Promise((resolve) => {
            tween(wolf)
                .to(0.10, { position: recoil, scale: new Vec3(0.92, 1.08, 1) }, { easing: 'quadOut' })
                .to(0.14, { position: target, scale: new Vec3(1.18, 0.88, 1) }, { easing: 'cubicIn' })
                .to(0.10, { scale: Vec3.ONE }, { easing: 'quadOut' })
                .call(() => resolve())
                .start();
            tween(sheep)
                .delay(0.10)
                .to(0.05, { position: new Vec3(sheepStart.x - 3, sheepStart.y + 2, 0) })
                .to(0.05, { position: new Vec3(sheepStart.x + 3, sheepStart.y - 2, 0) })
                .to(0.14, { scale: new Vec3(0.08, 0.08, 1) }, { easing: 'cubicIn' })
                .start();
            tween(sheepOpacity).delay(0.17).to(0.17, { opacity: 0 }).start();
        });
    }
}
