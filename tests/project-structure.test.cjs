const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.join(__dirname, '..');

function cocosClassId(uuid) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const hex = uuid.replace(/-/g, '');
    let value = hex.slice(0, 5);
    for (let index = 5; index < 32; index += 3) {
        const group = Number.parseInt(hex.slice(index, index + 3), 16);
        value += alphabet[group >> 6] + alphabet[group & 63];
    }
    return value;
}

test('project declares the installed Cocos Creator 3.8.4 version', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
    assert.equal(manifest.creator.version, '3.8.4');
});

test('Main scene owns a live GameApp component with the imported script class id', () => {
    const scriptMeta = JSON.parse(fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts.meta'),
        'utf8',
    ));
    const scene = JSON.parse(fs.readFileSync(
        path.join(projectRoot, 'assets', 'scenes', 'Main.scene'),
        'utf8',
    ));
    const sceneMeta = JSON.parse(fs.readFileSync(
        path.join(projectRoot, 'assets', 'scenes', 'Main.scene.meta'),
        'utf8',
    ));
    const classId = cocosClassId(scriptMeta.uuid);
    const componentIndex = scene.findIndex((item) => item.__type__ === classId);

    assert.ok(componentIndex > 0, 'GameApp component should be serialized into Main.scene');
    assert.ok(scene[2]._components.some((reference) => reference.__id__ === componentIndex));
    assert.equal(scene[1]._id, sceneMeta.uuid);
});

test('project uses a 1080 x 1920 adaptive portrait design resolution', () => {
    const gameApp = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'),
        'utf8',
    );
    const scene = JSON.parse(fs.readFileSync(
        path.join(projectRoot, 'assets', 'scenes', 'Main.scene'),
        'utf8',
    ));
    const canvasTransform = scene.find((item) => item.__type__ === 'cc.UITransform' && item.node?.__id__ === 2);

    assert.match(gameApp, /const DESIGN_WIDTH = 1080;/);
    assert.match(gameApp, /const DESIGN_HEIGHT = 1920;/);
    assert.match(gameApp, /view\.on\('canvas-resize'/);
    assert.equal(canvasTransform._contentSize.width, 1080);
    assert.equal(canvasTransform._contentSize.height, 1920);
});

test('all runtime JSON and art resources were imported into the resources bundle', () => {
    const artDirectory = path.join(projectRoot, 'assets', 'resources', 'art');
    const pngFiles = fs.readdirSync(artDirectory).filter((name) => name.endsWith('.png'));
    assert.equal(pngFiles.length, 67);
    for (const season of ['summer', 'autumn', 'winter']) {
        assert.ok(pngFiles.includes(`pond-${season}.png`));
        assert.ok(pngFiles.includes(`tree-${season}.png`));
    }
    assert.ok(!pngFiles.includes('pond-waves.png'));
    assert.ok(pngFiles.includes('title-logo.png'));
    assert.ok(pngFiles.includes('button-undo.png'));
    for (let index = 1; index <= 12; index += 1) {
        assert.ok(pngFiles.includes(`grass-tile-${index}.png`));
    }
    ['box', 'box-2', 'box-3', 'box-4'].forEach((name) => {
        assert.ok(pngFiles.includes(`${name}.png`), `${name} should be available for movable boxes`);
    });
    ['ui-panel-gold', 'ui-panel-green', 'ui-button-gold', 'ui-button-green', 'ui-status-gold', 'ui-status-green', 'ui-bar-dark', 'ui-dialog', 'ui-modal', 'ui-overlay'].forEach((name) => {
        assert.ok(pngFiles.includes(`${name}.png`), `${name} should have a dedicated bitmap asset`);
    });
    pngFiles.forEach((name) => {
        const png = fs.readFileSync(path.join(artDirectory, name));
        const meta = JSON.parse(fs.readFileSync(path.join(artDirectory, `${name}.meta`), 'utf8'));
        const frame = Object.values(meta.subMetas).find(item => item.importer === 'sprite-frame').userData;
        assert.equal(frame.rawWidth, png.readUInt32BE(16), `${name} sprite width`);
        assert.equal(frame.rawHeight, png.readUInt32BE(20), `${name} sprite height`);
        if (name === 'obstacle.png' || name.startsWith('pond-')) {
            if (name !== 'pond-winter.png') {
                assert.equal(frame.packable, false);
                assert.equal(meta.subMetas['6c48a'].userData.wrapModeS, 'repeat');
            }
            assert.equal(frame.width, frame.rawWidth, `${name} full width`);
            assert.equal(frame.height, frame.rawHeight, `${name} full height`);
        }
    });
    ['levels.json', 'guides.json'].forEach((name) => {
        const file = path.join(projectRoot, 'assets', 'resources', 'data', name);
        assert.ok(fs.existsSync(file));
        assert.ok(fs.existsSync(`${file}.meta`));
    });
});

test('generated audio effects are valid imported PCM wave resources', () => {
    const audioDirectory = path.join(projectRoot, 'assets', 'resources', 'audio');
    const expected = ['click', 'slide', 'escape', 'wolf', 'eat', 'death', 'trap', 'win', 'lose', 'transition', 'undo', 'guide', 'bgm'];
    expected.forEach((name) => {
        const wavPath = path.join(audioDirectory, `${name}.wav`);
        const wav = fs.readFileSync(wavPath);
        const meta = JSON.parse(fs.readFileSync(`${wavPath}.meta`, 'utf8'));
        assert.equal(wav.subarray(0, 4).toString('ascii'), 'RIFF');
        assert.equal(wav.subarray(8, 12).toString('ascii'), 'WAVE');
        assert.equal(wav.readUInt16LE(20), 1, `${name}: PCM`);
        assert.equal(wav.readUInt16LE(22), 1, `${name}: mono`);
        assert.equal(wav.readUInt16LE(34), 16, `${name}: 16-bit samples`);
        assert.equal(wav.readUInt32LE(40), wav.length - 44, `${name}: data length`);
        const seconds = (wav.length - 44) / wav.readUInt32LE(28);
        assert.ok(name === 'bgm' ? seconds >= 30 : seconds > 0.05 && seconds < 2, `${name}: duration`);
        let peak = 0;
        for (let i = 44; i < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
        assert.ok(peak > 1000 && peak < 32767, `${name}: silent or clipped`);
        assert.equal(meta.importer, 'audio-clip');
    });
});

test('editor clears any occupied tile without an eraser tool or full board rebuild', () => {
    const editorLogic = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'screens', 'EditorScreenLogic.ts'), 'utf8');
    const boardView = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'BoardView.ts'), 'utf8');
    const editorPrefab = JSON.parse(fs.readFileSync(path.join(projectRoot, 'assets', 'resources', 'ui', 'screens', 'UIEditor.prefab'), 'utf8'));
    assert.doesNotMatch(editorLogic, /key:\s*'erase'/);
    assert.match(editorLogic, /const nextId = current === 0 \? this\.selectedEditorId : 0/);
    assert.match(editorLogic, /this\.board\?\.updateEditorCell\(row, col, nextId, state\)/);
    assert.match(boardView, /public updateEditorCell\(/);
    const eraseTab = editorPrefab.find((entry) => entry?._name === 'Tab-erase');
    assert.equal(eraseTab?._active, false);
    const boxTab = editorPrefab.find((entry) => entry?._name === 'Tab-box');
    assert.equal(boxTab?._active, true);
});

test('editor tool switching preserves the board instance and only refreshes the palette', () => {
    const editorLogic = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'screens', 'EditorScreenLogic.ts'), 'utf8');
    const tabBinding = editorLogic.match(/EDITOR_GROUPS\.forEach\(\(group\) => \{([\s\S]*?)\n        \}\);/)?.[1] ?? '';
    const paletteBinding = editorLogic.match(/private buildEditorPalette\(parent: Node\): void \{([\s\S]*?)\n    \}/)?.[1] ?? '';
    assert.match(tabBinding, /this\.scheduleEditorPaletteRefresh\(\)/);
    assert.doesNotMatch(tabBinding, /this\.showEditorScreen\(\)/);
    assert.match(paletteBinding, /this\.scheduleEditorPaletteRefresh\(/);
    assert.doesNotMatch(paletteBinding, /this\.showEditorScreen\(\)/);
});

test('editor node replacement is deferred until after touch event dispatch', () => {
    const editorLogic = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'screens', 'EditorScreenLogic.ts'), 'utf8');
    assert.match(editorLogic, /private scheduleEditorPaletteRefresh\(\): void[\s\S]*this\.actions\.scheduleOnce\(\(\) =>/);
    assert.match(editorLogic, /private scheduleEditorScreenRefresh\(\): void[\s\S]*this\.actions\.scheduleOnce\(\(\) =>/);
    assert.match(editorLogic, /private changeEditorSize[\s\S]*this\.scheduleEditorScreenRefresh\(\)/);
    assert.match(editorLogic, /private changeEditorGoal[\s\S]*this\.scheduleEditorScreenRefresh\(\)/);
});


test('board uses its full-map base without generating an extra viewport background', () => {
    const boardView = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'BoardView.ts'), 'utf8');
    const assetCatalog = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'AssetCatalog.ts'), 'utf8');
    assert.match(boardView, /createPanel\(boardPanel, 'MapBase', mapWidth, mapHeight/);
    assert.doesNotMatch(boardView, /MapBackground|assets\.get\('mapBackground'\)/);
    assert.doesNotMatch(assetCatalog, /mapBackground:\s*'map-down-bg'/);
});

test('editor playtest preserves the campaign level and clears playtest state on home', () => {
    const gameApp = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'), 'utf8');
    const playtestMethod = gameApp.match(/private async playEditorLevel\([^)]*\): Promise<void> \{([\s\S]*?)\n    \}/)?.[1] ?? '';
    assert.doesNotMatch(playtestMethod, /this\.currentLevel\s*=/);
    assert.match(playtestMethod, /transitionToLevel\(this\.currentLevel\)/);
    const homeMethod = gameApp.match(/private goHome\(\): void \{([\s\S]*?)\n    \}/)?.[1] ?? '';
    assert.match(homeMethod, /this\.progressTracking = true/);
    assert.match(homeMethod, /this\.playtestLevel = null/);
    assert.match(homeMethod, /this\.currentLevel = this\.resumeLevelIndex\(\)/);
    assert.match(homeMethod, /createInitialState\(this\.levels\[this\.currentLevel\]\)/);
});

test('campaign resumes from the highest completed level and persists completion count', () => {
    const gameApp = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'), 'utf8');
    const progressStore = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'storage', 'ProgressStore.ts'), 'utf8');
    assert.match(progressStore, /loadMaxCompletedLevels\(\)/);
    assert.match(progressStore, /saveMaxCompletedLevels\(count: number\)/);
    assert.match(progressStore, /return this\.loadMaxUnlockedLevel\(\)/);
    assert.match(gameApp, /this\.maxCompletedLevels = Math\.min\(this\.store\.loadMaxCompletedLevels\(\), this\.levels\.length\)/);
    assert.match(gameApp, /private resumeLevelIndex\(\): number/);
    assert.match(gameApp, /this\.currentLevel = this\.resumeLevelIndex\(\)/);
    assert.match(gameApp, /this\.store\.saveMaxCompletedLevels\(this\.maxCompletedLevels\)/);
});

test('previous and undo buttons share next button canvas and SpriteFrame geometry', () => {
    const artDirectory = path.join(projectRoot, 'assets', 'resources', 'art');
    const read = (name) => {
        const png = fs.readFileSync(path.join(artDirectory, `${name}.png`));
        const meta = JSON.parse(fs.readFileSync(path.join(artDirectory, `${name}.png.meta`), 'utf8'));
        const geometry = structuredClone(meta.subMetas.f9941.userData);
        delete geometry.imageUuidOrDatabaseUri;
        delete geometry.atlasUuid;
        return { width: png.readUInt32BE(16), height: png.readUInt32BE(20), geometry };
    };
    const next = read('button-next');
    ['button-last', 'button-undo'].forEach((name) => {
        const candidate = read(name);
        assert.equal(candidate.width, next.width);
        assert.equal(candidate.height, next.height);
        assert.deepEqual(candidate.geometry, next.geometry);
    });
});

test('all runtime UI screens are loadable Cocos prefabs', () => {
    const screens = [
        ['screens', 'UIMain'],
        ['screens', 'UIGame'],
        ['screens', 'UIGuide'],
        ['screens', 'UIEditor'],
        ['popups', 'UIResultModal'],
    ];

    screens.forEach(([folder, name]) => {
        const prefabPath = path.join(projectRoot, 'assets', 'resources', 'ui', folder, `${name}.prefab`);
        const prefab = JSON.parse(fs.readFileSync(prefabPath, 'utf8'));
        const meta = JSON.parse(fs.readFileSync(`${prefabPath}.meta`, 'utf8'));
        assert.equal(prefab[0].__type__, 'cc.Prefab');
        assert.equal(prefab[0]._name, name);
        assert.equal(prefab[1]._name, name);
        const rootTransform = prefab.find((item) => item.__type__ === 'cc.UITransform' && item.node?.__id__ === 1);
        assert.equal(rootTransform._contentSize.width, 1080);
        assert.equal(rootTransform._contentSize.height, 1920);
        const previewRoot = prefab.find((item) => item.__type__ === 'cc.Node' && item._name === 'PrefabContent');
        assert.ok(previewRoot, `${name} should contain an editable visual hierarchy`);
        assert.ok(previewRoot._children.length > 1, `${name} should not be an empty shell`);
        assert.equal(meta.importer, 'prefab');
    });
});

test('board item prefabs exist for each character type', () => {
    const items = ['ItemSheep', 'ItemWolf', 'ItemObstacle', 'ItemTrap', 'ItemVillage', 'ItemBox'];
    items.forEach((name) => {
        const prefabPath = path.join(projectRoot, 'assets', 'resources', 'ui', 'items', `${name}.prefab`);
        const prefab = JSON.parse(fs.readFileSync(prefabPath, 'utf8'));
        assert.equal(prefab[0]._name, name);
        const icon = prefab.find((item) => item.__type__ === 'cc.Node' && item._name === 'Icon');
        assert.ok(icon, `${name} should contain an Icon node`);
        assert.ok(icon._components.some((reference) => prefab[reference.__id__]?.__type__ === 'cc.Sprite'));
    });
    const factory = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'items', 'BoardItemFactory.ts'),
        'utf8',
    );
    assert.match(factory, /ui\/items\/ItemSheep/);
    assert.match(factory, /resources\.load/);
    assert.match(factory, /optional prefab missing/);
});

test('Main scene owns layer nodes; ViewManager owns UI prefab catalog', () => {
    const scene = JSON.parse(fs.readFileSync(
        path.join(projectRoot, 'assets', 'scenes', 'Main.scene'),
        'utf8',
    ));
    const serialized = JSON.stringify(scene);
    const manager = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'UiLayerManager.ts'),
        'utf8',
    );
    const viewManager = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'ViewManager.ts'),
        'utf8',
    );
    const gameApp = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'),
        'utf8',
    );
    assert.doesNotMatch(serialized, /"uiMainPrefab"/);
    assert.doesNotMatch(serialized, /"uiGamePrefab"/);
    assert.doesNotMatch(gameApp, /@property\(Prefab\)/);
    assert.doesNotMatch(gameApp, /uiMainPrefab|uiGamePrefab|uiGuidePrefab|uiEditorPrefab|uiResultModalPrefab/);
    const canvas = scene.find((item) => item.__type__ === 'cc.Node' && item._name === 'Canvas');
    const childNames = canvas._children.map((child) => scene[child.__id__]._name);
    assert.equal(childNames[0], 'Background');
    assert.deepEqual(childNames.slice(2, 6), ['View', 'WeatherSystem', 'Pop', 'Guide']);
    assert.equal(childNames.at(-1), 'TransitionCloud');
    const weatherNode = scene.find((item) => item.__type__ === 'cc.Node' && item._name === 'WeatherSystem');
    assert.ok(weatherNode, 'Canvas should contain WeatherSystem layer');
    assert.match(manager, /showPrefab\(\s*level: UiLayerLevel/);
    assert.match(manager, /showPersistent\(/);
    assert.match(manager, /registerPersistent\(/);
    assert.match(viewManager, /VIEW_CATALOG/);
    assert.match(viewManager, /sceneResident:\s*true/);
    assert.match(viewManager, /ui\/screens\/UIGame/);
    assert.match(viewManager, /ui\/popups\/UIResultModal/);
    assert.match(viewManager, /public async load\(\)/);
    assert.match(viewManager, /public show\(/);
    assert.doesNotMatch(viewManager, /ui\/screens\/UIMain/);
    assert.match(viewManager, /prepareMainScreen/);
    assert.doesNotMatch(viewManager, /instantiate\(/);
    assert.match(gameApp, /ViewManager/);
    assert.match(gameApp, /this\.views\.load\(\)/);
    assert.match(gameApp, /this\.views\.show\(/);
    assert.match(gameApp, /showView\('UIGame'\)/);
    assert.match(gameApp, /viewLayer/);
    assert.match(gameApp, /popLayer/);
    assert.match(gameApp, /guideLayer/);
    const viewNode = scene.find((item) => item.__type__ === 'cc.Node' && item._name === 'View');
    assert.ok(viewNode, 'Canvas should contain View layer');
});


test('editor is only offered after completing the campaign and loads on demand', () => {
    const ui = path.join(projectRoot, 'assets/game/scripts/ui');
    const menu = fs.readFileSync(path.join(ui, 'screens/MainScreenLogic.ts'), 'utf8');
    const app = fs.readFileSync(path.join(ui, 'GameApp.ts'), 'utf8');
    const views = fs.readFileSync(path.join(ui, 'ViewManager.ts'), 'utf8');
    assert.match(menu, /editorButton.active = total > 0 && completed >= total/);
    assert.match(views, /key !== 'UIEditor'/);
    assert.match(app, /private async openEditor[\s\S]*maxCompletedLevels < this.levels.length[\s\S]*loadOne\('UIEditor'\)/);
    assert.doesNotMatch(app.slice(app.indexOf('private async boot'), app.indexOf('private requireLayer')), /loadOne\('UIEditor'\)/);
});

test('loading transition is globally callable with queued async operations', () => {
    const transition = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'LoadingTransition.ts'),
        'utf8',
    );
    const gameApp = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'),
        'utf8',
    );
    assert.match(transition, /public static run<T>\(operation: AsyncLoadingOperation<T>\): Promise<T>/);
    assert.match(transition, /this\.queue\.then\(\(\) => this\.execute\(operation\)\)/);
    assert.match(transition, /return await operation\(\)/);
    assert.match(gameApp, /LoadingTransition\.configure\(this\.transitionCloud, this\.node/);
    // Cloud transition is only used when loading a map, not on the main menu / boot.
    assert.equal((gameApp.match(/LoadingTransition\.run\(async \(\) =>/g) ?? []).length, 1);
    assert.match(gameApp, /private async transitionToLevel[\s\S]*LoadingTransition\.run/);
});

test('every level entry uses the cloud transition and cells use grass tiles only', () => {
    const gameApp = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'),
        'utf8',
    );
    const boardView = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'BoardView.ts'),
        'utf8',
    );
    assert.match(gameApp, /private async resetLevel\(\): Promise<void>[\s\S]*await this\.transitionToLevel\(this\.currentLevel\)/);
    assert.match(gameApp, /private async startMainGame\(\): Promise<void>[\s\S]*await this\.transitionToLevel\(this\.currentLevel\)/);
    assert.match(gameApp, /private async playEditorLevel\([\s\S]*await this\.transitionToLevel\(this\.currentLevel\)/);
    assert.match(boardView, /this\.createGrassTile\(cell, row, col\)/);
    assert.doesNotMatch(boardView, /decorateCell|usesStaticCellBackground|cellFill\(/);
    assert.match(boardView, /if \(this\.options\.editorMode\) \{\s+const tileId = state\.level\.map/);
    assert.match(boardView, /new Map\(state\.traps\.map/);
    assert.match(boardView, /const terrain = trap \?\? village/);
    assert.match(boardView, /resolution\.state\.traps\.some[\s\S]*icon\.destroy\(\);\s+this\.trapNodes\.delete\(key\)/);
    assert.match(boardView, /this\.items\.spawn\(/);
});

test('screen switches hide the previous UI and only destroy non-persistent nodes', () => {
    const manager = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'UiLayerManager.ts'),
        'utf8',
    );
    assert.match(manager, /current\.active = false;/);
    assert.match(manager, /persistents\.has\(current\)/);
    assert.match(manager, /current\.destroy\(\)/);
});

test('legacy runtime-built screens and their dynamic screen entry point are removed', () => {
    const gameApp = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'), 'utf8');
    const layerManager = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'UiLayerManager.ts'), 'utf8');
    assert.doesNotMatch(gameApp, /buildGameScreenLegacy|showResultModalLegacy|showEditorScreenLegacy|createStatusBox|beginScreen/);
    assert.doesNotMatch(layerManager, /public show\(/);
    assert.doesNotMatch(layerManager, /createUiNode/);
});

test('game and editor prefabs leave generated board scenes empty', () => {
    ['UIGame', 'UIEditor'].forEach((name) => {
        const prefab = JSON.parse(fs.readFileSync(
            path.join(projectRoot, 'assets', 'resources', 'ui', 'screens', `${name}.prefab`),
            'utf8',
        ));
        const boardHost = prefab.find((item) => item.__type__ === 'cc.Node' && item._name === 'BoardHost');
        assert.ok(boardHost, `${name} should expose a BoardHost for runtime content`);
        assert.deepEqual(boardHost._children, [], `${name} must not serialize example board cells`);
        assert.equal(
            prefab.some((item) => item.__type__ === 'cc.Node' && item._name === 'BoardBackground'),
            false,
            `${name} board background belongs to the generated scene`,
        );
        assert.equal(
            prefab.some((item) => item.__type__ === 'cc.Node' && item._name === 'ResultModal'),
            false,
            'ResultModal belongs to the popup prefab, not UIGame',
        );
    });
});

test('UI prefabs group layout into top, middle, and bottom containers', () => {
    const screens = [
        ['screens', 'UIMain'],
        ['screens', 'UIGame'],
        ['screens', 'UIGuide'],
        ['screens', 'UIEditor'],
    ];
    screens.forEach(([folder, name]) => {
        const prefab = JSON.parse(fs.readFileSync(
            path.join(projectRoot, 'assets', 'resources', 'ui', folder, `${name}.prefab`),
            'utf8',
        ));
        const nodes = prefab
            .map((item, id) => ({ item, id }))
            .filter(({ item }) => item.__type__ === 'cc.Node');
        const containers = ['TopContainer', 'MiddleContainer', 'BottomContainer']
            .map((containerName) => nodes.find(({ item }) => item._name === containerName));

        containers.forEach((container, index) => {
            assert.ok(container, `${name} should contain ${['top', 'middle', 'bottom'][index]} layout group`);
        });
        const boardHost = nodes.find(({ item }) => item._name === 'BoardHost');
        if (boardHost) {
            assert.equal(boardHost.item._parent.__id__, containers[1].id, `${name} BoardHost should belong to MiddleContainer`);
        }
    });
});

test('every serialized UI node and component has native prefab metadata', () => {
    const prefabs = [
        ['screens', 'UIMain'],
        ['screens', 'UIGame'],
        ['screens', 'UIGuide'],
        ['screens', 'UIEditor'],
        ['popups', 'UIResultModal'],
    ];
    prefabs.forEach(([folder, name]) => {
        const prefab = JSON.parse(fs.readFileSync(
            path.join(projectRoot, 'assets', 'resources', 'ui', folder, `${name}.prefab`),
            'utf8',
        ));
        prefab.forEach((item, id) => {
            if (item.__type__ === 'cc.Node') {
                assert.equal(prefab[item._prefab?.__id__]?.__type__, 'cc.PrefabInfo', `${name} node ${id} is missing PrefabInfo`);
            } else if (['cc.UITransform', 'cc.Sprite', 'cc.Label'].includes(item.__type__)) {
                assert.equal(prefab[item.__prefab?.__id__]?.__type__, 'cc.CompPrefabInfo', `${name} component ${id} is missing CompPrefabInfo`);
            }
        });
    });
});

test('prefab nodes never mix sprite and label rendering components', () => {
    const prefabs = [
        ['screens', 'UIMain'],
        ['screens', 'UIGame'],
        ['screens', 'UIGuide'],
        ['screens', 'UIEditor'],
        ['popups', 'UIResultModal'],
    ];
    for (const [folder, prefabName] of prefabs) {
        const prefab = JSON.parse(fs.readFileSync(
            path.join(projectRoot, 'assets', 'resources', 'ui', folder, `${prefabName}.prefab`),
            'utf8',
        ));
        for (const item of prefab) {
            if (item.__type__ !== 'cc.Node') continue;
            const componentTypes = item._components.map((component) => prefab[component.__id__]?.__type__);
            assert.ok(
                !(componentTypes.includes('cc.Sprite') && componentTypes.includes('cc.Label')),
                `${prefabName}/${item._name} must use a child Label node`,
            );
        }
    }
});

test('prefab UI panels and commands use dedicated sprite assets', () => {
    const expectedByPrefab = {
        'screens/UIMain': ['StartButton', 'EditorButton'],
        'screens/UIGame': ['TopPanel', 'SeasonBar', 'SheepStatus', 'GoalStatus', 'WolfStatus'],
        'screens/UIEditor': ['Header', 'SizeBar', 'GoalMinus', 'GoalPlus', 'ResizeMap', 'ClearButton', 'PlayButton', 'SaveButton', 'EditorTabs'],
        'screens/UIGuide': ['GuideShadeTop', 'GuideShadeBottom', 'GuideShadeLeft', 'GuideShadeRight', 'GuideDialog', 'GuideGrandpa'],
        'popups/UIResultModal': ['ModalShade', 'ModalPanel'],
    };
    Object.entries(expectedByPrefab).forEach(([relative, expectedNodes]) => {
        const prefab = JSON.parse(fs.readFileSync(
            path.join(projectRoot, 'assets', 'resources', 'ui', `${relative}.prefab`),
            'utf8',
        ));
        expectedNodes.forEach((nodeName) => {
            const nodeId = prefab.findIndex((item) => item.__type__ === 'cc.Node' && item._name === nodeName);
            const node = prefab[nodeId];
            assert.ok(node, `${relative}/${nodeName} should exist`);
            assert.ok(node._components.some((reference) => prefab[reference.__id__]?.__type__ === 'cc.Sprite'), `${relative}/${nodeName} should use a Sprite asset`);
        });
    });
});

test('each screen and popup has dedicated UI binding and logic classes', () => {
    const pairs = [
        ['screens/MainScreenUI.ts', 'screens/MainScreenLogic.ts', 'MainScreenUI', 'MainScreenLogic'],
        ['screens/GameScreenUI.ts', 'screens/GameScreenLogic.ts', 'GameScreenUI', 'GameScreenLogic'],
        ['screens/EditorScreenUI.ts', 'screens/EditorScreenLogic.ts', 'EditorScreenUI', 'EditorScreenLogic'],
        ['screens/GuideScreenUI.ts', 'screens/GuideScreenLogic.ts', 'GuideScreenUI', 'GuideScreenLogic'],
        ['popups/ResultModalUI.ts', 'popups/ResultModalLogic.ts', 'ResultModalUI', 'ResultModalLogic'],
        ['items/BoardItemUI.ts', 'items/BoardItemLogic.ts', 'BoardItemUI', 'BoardItemLogic'],
    ];
    pairs.forEach(([uiPath, logicPath, uiClass, logicClass]) => {
        const uiSource = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', uiPath), 'utf8');
        const logicSource = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', logicPath), 'utf8');
        assert.match(uiSource, new RegExp(`export class ${uiClass}`));
        assert.doesNotMatch(uiSource, new RegExp(`export class ${logicClass}`));
        assert.match(logicSource, new RegExp(`export class ${logicClass}`));
        assert.doesNotMatch(logicSource, new RegExp(`export class ${uiClass}`));
    });
    const base = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'core', 'UiLogicBase.ts'),
        'utf8',
    );
    const layers = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'core', 'UiLayerLevel.ts'),
        'utf8',
    );
    assert.match(base, /export abstract class UiLogicBase/);
    assert.match(layers, /View = 1/);
    assert.match(layers, /Pop = 2/);
    assert.match(layers, /Guide = 3/);
    const logicFiles = {
        MainScreenLogic: 'screens/MainScreenLogic.ts',
        GameScreenLogic: 'screens/GameScreenLogic.ts',
        EditorScreenLogic: 'screens/EditorScreenLogic.ts',
        GuideScreenLogic: 'screens/GuideScreenLogic.ts',
        ResultModalLogic: 'popups/ResultModalLogic.ts',
    };
    Object.entries(logicFiles).forEach(([name, relative]) => {
        const source = fs.readFileSync(path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', relative), 'utf8');
        assert.match(source, new RegExp(`export class ${name} extends UiLogicBase`));
        assert.match(source, /super\(UiLayerLevel\./);
    });
});

test('BoardView builds the full map and pans the camera with two fingers', () => {
    const boardView = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'BoardView.ts'),
        'utf8',
    );
    assert.match(boardView, /row = 0; row < state\.rows/);
    assert.match(boardView, /col = 0; col < state\.cols/);
    assert.doesNotMatch(boardView, /this\.render\(intermediate/);
    assert.match(boardView, /this\.frame\.setPosition\(this\.cameraOffset\)/);
    assert.match(boardView, /this\.boardPanel\?\.setPosition\(0, 0, 0\)/);
    assert.match(boardView, /this\.content\.getComponent\(UITransform\)!\.setContentSize\(boardWidth, boardHeight\)/);
    assert.match(boardView, /this\.frame\.getComponent\(UITransform\)!\.setContentSize\(boardWidth, boardHeight\)/);
    assert.match(boardView, /this\.border\.setSiblingIndex\(this\.content\.getSiblingIndex\(\) \+ 1\)/);
    assert.match(boardView, /this\.border\.getComponent\(UITransform\)!\.setContentSize\(rimWidth, rimHeight\)/);
    assert.match(boardView, /this\.border\.setParent\(scrolling \? viewport\.parent : this\.frame\)/);
    assert.match(boardView, /const boardWidth = state\.cols \* this\.cellSize/);
    assert.match(boardView, /const boardHeight = state\.rows \* this\.cellSize/);
    assert.match(boardView, /const BOARD_RENDER_SCALE = 1\.5/);
    assert.match(boardView, /\* BOARD_RENDER_SCALE/);
    assert.match(boardView, /createPanel\(boardPanel, 'MapBase', mapWidth, mapHeight, 0, 0/);
    assert.match(boardView, /col - \(state\.cols - 1\) \/ 2/);
    assert.match(boardView, /state\.rows - 1\) \/ 2 - row/);
    assert.doesNotMatch(boardView, /Mask/);
    assert.doesNotMatch(boardView, /GRAPHICS_RECT/);
    assert.match(boardView, /event\.getAllTouches\(\)/);
    assert.match(boardView, /startCameraPan/);
    assert.match(boardView, /updateCameraPan/);
    assert.match(boardView, /clampCameraOffset/);
    assert.match(boardView, /MAX_VISIBLE_CELLS = VIEWPORT_SIZE/);
    assert.match(boardView, /chooseFollowSheep\(resolution.state, resolution\)/);
    assert.doesNotMatch(boardView, /startViewportPan/);
    assert.doesNotMatch(boardView, /SlideMinimapView\.create/);
});

test('board swipe completion handles touches released outside the screen', () => {
    const boardView = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'BoardView.ts'),
        'utf8',
    );
    assert.match(boardView, /const finishSwipe = \(event: EventTouch\): void =>/);
    assert.match(boardView, /TOUCH_END, finishSwipe/);
    assert.match(boardView, /TOUCH_CANCEL, finishSwipe/);
});

test('board move controls listen for keyboard arrow keys', () => {
    const boardView = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'BoardView.ts'),
        'utf8',
    );
    assert.match(boardView, /Input\.EventType\.KEY_DOWN/);
    assert.match(boardView, /KeyCode\.ARROW_UP/);
    assert.match(boardView, /KeyCode\.ARROW_DOWN/);
    assert.match(boardView, /KeyCode\.ARROW_LEFT/);
    assert.match(boardView, /KeyCode\.ARROW_RIGHT/);
    assert.match(boardView, /public dispose\(\): void/);
});

test('result modal uses dedicated win and lose hero art', () => {
    const assetCatalog = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'presentation', 'AssetCatalog.ts'),
        'utf8',
    );
    const gameApp = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'GameApp.ts'),
        'utf8',
    );
    const resultLogic = fs.readFileSync(
        path.join(projectRoot, 'assets', 'game', 'scripts', 'ui', 'popups', 'ResultModalLogic.ts'),
        'utf8',
    );
    assert.match(assetCatalog, /heroWin:\s*'hero-win'/);
    assert.match(assetCatalog, /heroLose:\s*'hero-lose'/);
    assert.ok(fs.existsSync(path.join(projectRoot, 'assets', 'resources', 'art', 'hero-win.png')));
    assert.ok(fs.existsSync(path.join(projectRoot, 'assets', 'resources', 'art', 'hero-lose.png')));
    assert.match(gameApp, /result === 'win' \? 'heroWin' : 'heroLose'/);
    assert.match(gameApp, /trappedSheep.length && !attacks.length \? 'trap' : 'wolf'/);
    assert.doesNotMatch(resultLogic, /ResultOutcome|outcome:|heroWin|heroLose/);
});
