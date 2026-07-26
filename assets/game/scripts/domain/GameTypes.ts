export type Direction = 'up' | 'down' | 'left' | 'right';

export type EntityKind = 'sheep' | 'wolf' | 'obstacle' | 'box';

export type GameStatus = 'playing' | 'win' | 'lose';

export interface GridPosition {
    row: number;
    col: number;
}

export interface Entity extends GridPosition {
    key: string;
    id: number;
    kind: EntityKind;
}

export interface StaticEntity extends GridPosition {
    id: number;
}

export interface LevelDefinition {
    title?: string;
    goal: number;
    moveObstacle: 0 | 1;
    map: number[][];
}

export interface GuideCellHighlight {
    type: 'cell';
    row: number;
    col: number;
}

export interface GuideTargetHighlight {
    type: 'target';
    /** 运行时解析为具体节点，例如小地图。 */
    name: 'minimap';
}

export type GuideHighlight = GuideCellHighlight | GuideTargetHighlight;

export interface GuideDefinition {
    level: number;
    lines: string[];
    highlight: GuideHighlight;
}

export interface GameState {
    level: LevelDefinition;
    rows: number;
    cols: number;
    goal: number;
    escapedSheep: number;
    sheep: Entity[];
    wolves: Entity[];
    obstacles: Entity[];
    boxes: Entity[];
    villages: StaticEntity[];
    traps: StaticEntity[];
    status: GameStatus;
}

export interface EntityMovement {
    key: string;
    id: number;
    kind: EntityKind;
    from: GridPosition;
    to: GridPosition;
}

export interface WolfAttack {
    wolfKey: string;
    targetKey: string;
    targetId: number;
    from: GridPosition;
    to: GridPosition;
}

export interface TurnEvents {
    escaped: string[];
    eaten: string[];
    trappedSheep: string[];
    trappedWolves: string[];
    attacks: WolfAttack[];
}

export interface TurnResolution {
    state: GameState;
    movements: EntityMovement[];
    events: TurnEvents;
}

export const DIRECTION_VECTORS: Record<Direction, readonly [number, number]> = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1],
};
