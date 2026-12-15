import { resources, SpriteFrame } from 'cc';
import { getTileKind, getVariantIndex } from '../domain/EntityCatalog';

const FILES = {
    mainBackground: 'main-bg',
    cloud: 'cloud-panel',
    hero: 'hero-main',
    heroWin: 'hero-win',
    heroLose: 'hero-lose',
    guideGrandpa: 'guide-grandpa',
    startButton: 'button-start',
    homeButton: 'button-home',
    previousButton: 'button-last',
    nextButton: 'button-next',
    undoButton: 'button-undo',
    replayButton: 'button-replay',
    settingButton: 'button-setting',
    riverTile: 'river-tile',
    grass1: 'grass-tile-1',
    grass2: 'grass-tile-2',
    grass3: 'grass-tile-3',
    grass4: 'grass-tile-4',
    grass5: 'grass-tile-5',
    grass6: 'grass-tile-6',
    grass7: 'grass-tile-7',
    grass8: 'grass-tile-8',
    grass9: 'grass-tile-9',
    grass10: 'grass-tile-10',
    grass11: 'grass-tile-11',
    grass12: 'grass-tile-12',
    sheep: 'sheep',
    sheep2: 'sheep-2',
    sheep3: 'sheep-3',
    sheep4: 'sheep-4',
    sheep5: 'sheep-5',
    wolf: 'wolf',
    wolf2: 'wolf-2',
    wolf3: 'wolf-3',
    wolf4: 'wolf-4',
    wolf5: 'wolf-5',
    village: 'village',
    village2: 'village-2',
    village3: 'village-3',
    village4: 'village-4',
    obstacle: 'obstacle',
    obstacle2: 'obstacle-2',
    summerPond: 'pond-summer',
    autumnPond: 'pond-autumn',
    winterPond: 'pond-winter',
    summerTree: 'tree-summer',
    autumnTree: 'tree-autumn',
    winterTree: 'tree-winter',
    box: 'box',
    box2: 'box-2',
    box3: 'box-3',
    box4: 'box-4',
    trap: 'trap',
    trap2: 'trap-2',
    trap3: 'trap-3',
    trap4: 'trap-4',
} as const;

export type AssetKey = keyof typeof FILES;

const OBSTACLES = [
    ['obstacle', 'obstacle2'],
    ['summerPond', 'summerTree'],
    ['autumnPond', 'autumnTree'],
    ['winterPond', 'winterTree'],
] as const;

const GRASS_TILE_KEYS = [
    'grass1',
    'grass2',
    'grass3',
    'grass4',
    'grass5',
    'grass6',
    'grass7',
    'grass8',
    'grass9',
    'grass10',
    'grass11',
    'grass12',
] as const;

function stableGrassIndex(row: number, col: number): number {
    let hash = (row * 73428767 + col * 91227153 + row * col * 4231 + 0x9e3779b9) >>> 0;
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 2246822519);
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 3266489917);
    hash ^= hash >>> 16;
    return (hash >>> 0) % GRASS_TILE_KEYS.length;
}

function loadSpriteFrame(file: string): Promise<SpriteFrame> {
    return new Promise((resolve, reject) => {
        resources.load(`art/${file}/spriteFrame`, SpriteFrame, (error, frame) => {
            if (error || !frame) {
                reject(error ?? new Error(`Missing sprite frame: ${file}`));
                return;
            }
            resolve(frame);
        });
    });
}

export class AssetCatalog {
    private readonly frames = new Map<AssetKey, SpriteFrame>();
    private readonly loading = new Map<AssetKey, Promise<void>>();

    public constructor(private readonly levelIndex: () => number) {}

    public async load(keys: Iterable<AssetKey>): Promise<void> {
        const pending: Promise<void>[] = [];
        for (const key of keys) {
            if (this.frames.has(key)) continue;
            let request = this.loading.get(key);
            if (!request) {
                request = loadSpriteFrame(FILES[key]).then(frame => {
                    this.frames.set(key, frame);
                }).finally(() => this.loading.delete(key));
                this.loading.set(key, request);
            }
            pending.push(request);
        }
        await Promise.all(pending);
    }

    public loadBoard(map: number[][], index: number): Promise<void> {
        const keys = new Set<AssetKey>(GRASS_TILE_KEYS);
        for (const row of map) for (const id of row) {
            const key = this.tileKey(id, index);
            if (key) keys.add(key);
        }
        return this.load(keys);
    }

    public isLiquidPond(frame: SpriteFrame): boolean {
        return frame === this.frames.get('obstacle') || frame === this.frames.get('summerPond') || frame === this.frames.get('autumnPond');
    }

    public get(key: AssetKey): SpriteFrame {
        const frame = this.frames.get(key);
        if (!frame) throw new Error(`Sprite frame not loaded: ${key}`);
        return frame;
    }

    public grassForCell(row: number, col: number): SpriteFrame {
        return this.get(GRASS_TILE_KEYS[stableGrassIndex(row, col)]);
    }

    public forTile(id: number): SpriteFrame | null {
        const key = this.tileKey(id, this.levelIndex());
        return key ? this.get(key) : null;
    }

    private tileKey(id: number, levelIndex: number): AssetKey | null {
        const kind = getTileKind(id);
        if (kind === 'clear') return null;
        const season = Math.floor(levelIndex / 6) % 4;
        const variants: Record<Exclude<typeof kind, 'clear'>, readonly AssetKey[]> = {
            sheep: ['sheep', 'sheep2', 'sheep3', 'sheep4', 'sheep5'],
            wolf: ['wolf', 'wolf2', 'wolf3', 'wolf4', 'wolf5'],
            village: ['village', 'village2', 'village3', 'village4'],
            obstacle: OBSTACLES[season],
            box: ['box', 'box2', 'box3', 'box4'],
            trap: ['trap', 'trap2', 'trap3', 'trap4'],
        };
        const available = variants[kind];
        // Six solar terms per season. Old custom maps may contain mixed trap IDs.
        const index = kind === 'trap' ? season : getVariantIndex(id);
        return available[index % available.length];
    }
}
