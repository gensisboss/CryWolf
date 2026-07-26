import { BOX_IDS, OBSTACLE_IDS, SHEEP_IDS } from './EntityCatalog';
import { LevelDefinition } from './GameTypes';

export const MIN_EDITOR_SIZE = 1;
export const MAX_EDITOR_SIZE = 20;

export function createEmptyMap(rows = 6, cols = 6): number[][] {
    const safeRows = clampEditorSize(rows, 6);
    const safeCols = clampEditorSize(cols, 6);
    return Array.from({ length: safeRows }, () => Array<number>(safeCols).fill(0));
}

export function cloneMap(map: number[][]): number[][] {
    return map.map((row) => [...row]);
}

export function clampEditorSize(value: number, fallback: number): number {
    const normalized = Number.isFinite(value) ? Math.floor(value) : fallback;
    return Math.min(MAX_EDITOR_SIZE, Math.max(MIN_EDITOR_SIZE, normalized));
}

export function resizeMap(map: number[][], rows: number, cols: number): number[][] {
    const safeRows = clampEditorSize(rows, map.length || 6);
    const safeCols = clampEditorSize(cols, map[0]?.length || 6);
    const next = createEmptyMap(safeRows, safeCols);
    for (let row = 0; row < Math.min(safeRows, map.length); row += 1) {
        for (let col = 0; col < Math.min(safeCols, map[row].length); col += 1) {
            next[row][col] = map[row][col];
        }
    }
    return next;
}

export function placeTile(map: number[][], row: number, col: number, id: number): number[][] {
    const next = cloneMap(map);
    if (row >= 0 && row < next.length && col >= 0 && col < (next[0]?.length ?? 0)) {
        next[row][col] = id;
    }
    return next;
}

export function countSheep(map: number[][]): number {
    const ids = new Set<number>(SHEEP_IDS);
    return map.flat().filter((id) => ids.has(id)).length;
}

const obstacleToBox = new Map<number, number>(
    OBSTACLE_IDS.map((id, index) => [id, BOX_IDS[index]]),
);

/** Collapse retired obstacle variants (32–39) onto 水/树 (30/31). */
function remapLegacyObstacleId(id: number): number {
    if (id >= 32 && id <= 39) return OBSTACLE_IDS[(id - 30) % OBSTACLE_IDS.length];
    return id;
}

function remapLegacyObstacleIds(map: number[][]): number[][] {
    return map.map((row) => row.map(remapLegacyObstacleId));
}

function migrateLegacyMovingObstacles(map: number[][], moveObstacle: number | boolean): number[][] {
    if (Number(moveObstacle) !== 1) return cloneMap(map);
    return map.map((row) => row.map((id) => obstacleToBox.get(id) ?? id));
}

export function buildLevel(
    map: number[][],
    goal = 1,
    moveObstacle: number | boolean = 0,
    title = '',
): LevelDefinition {
    const normalizedTitle = typeof title === 'string' ? title.trim() : '';
    const limitedMap = remapLegacyObstacleIds(
        map.slice(0, MAX_EDITOR_SIZE).map((row) => row.slice(0, MAX_EDITOR_SIZE)),
    );
    return {
        ...(normalizedTitle ? { title: normalizedTitle } : {}),
        goal: Math.max(1, Math.floor(Number(goal) || 1)),
        moveObstacle: 0,
        map: migrateLegacyMovingObstacles(limitedMap, moveObstacle),
    };
}

function isMap(value: unknown): value is number[][] {
    return Array.isArray(value)
        && value.length > 0
        && value.length <= MAX_EDITOR_SIZE
        && value.every((row) => Array.isArray(row)
            && row.length > 0
            && row.length <= MAX_EDITOR_SIZE
            && row.every(Number.isFinite));
}

export function normalizeLevels(source: unknown): LevelDefinition[] {
    const record = source && typeof source === 'object' ? source as { levels?: unknown } : null;
    const declaredLevels = record?.levels;
    const sourceLevels = Array.isArray(declaredLevels) ? declaredLevels : source;
    if (!Array.isArray(sourceLevels)) return [];

    return sourceLevels.flatMap((item): LevelDefinition[] => {
        if (isMap(item)) {
            return [buildLevel(item, countSheep(item))];
        }
        if (!item || typeof item !== 'object') return [];
        const candidate = item as { map?: unknown; goal?: unknown; moveObstacle?: unknown; title?: unknown };
        if (!isMap(candidate.map)) return [];
        const width = candidate.map[0].length;
        if (candidate.map.some((row) => row.length !== width)) return [];
        return [buildLevel(
            candidate.map,
            Number(candidate.goal) || countSheep(candidate.map),
            Number(candidate.moveObstacle),
            typeof candidate.title === 'string' ? candidate.title : '',
        )];
    });
}

export function exportLevelJson(level: LevelDefinition): string {
    return JSON.stringify({
        ...(level.title ? { title: level.title.trim() } : {}),
        goal: Math.max(1, Math.floor(Number(level.goal) || 1)),
        moveObstacle: 0,
        map: cloneMap(level.map),
    }, null, 2);
}
