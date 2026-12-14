System.register("chunks:///_virtual/AssetCatalog.ts", ["cc", "./EntityCatalog.ts"], function (exports_1, context_1) {
    "use strict";
    var cc_1, EntityCatalog_1, FILES, GRASS_TILE_KEYS, AssetCatalog;
    var __moduleName = context_1 && context_1.id;
    function stableGrassIndex(row, col) {
        let hash = (row * 73428767 + col * 91227153 + row * col * 4231 + 0x9e3779b9) >>> 0;
        hash ^= hash >>> 16;
        hash = Math.imul(hash, 2246822519);
        hash ^= hash >>> 13;
        hash = Math.imul(hash, 3266489917);
        hash ^= hash >>> 16;
        return (hash >>> 0) % GRASS_TILE_KEYS.length;
    }
    function loadSpriteFrame(file) {
        return new Promise((resolve, reject) => {
            cc_1.resources.load(`art/${file}/spriteFrame`, cc_1.SpriteFrame, (error, frame) => {
                if (error || !frame) {
                    reject(error !== null && error !== void 0 ? error : new Error(`Missing sprite frame: ${file}`));
                    return;
                }
                resolve(frame);
            });
        });
    }
    return {
        setters: [
            function (cc_1_1) {
                cc_1 = cc_1_1;
            },
            function (EntityCatalog_1_1) {
                EntityCatalog_1 = EntityCatalog_1_1;
            }
        ],
        execute: function () {
            FILES = {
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
                box: 'box',
                box2: 'box-2',
                box3: 'box-3',
                box4: 'box-4',
                trap: 'trap',
                trap2: 'trap-2',
                trap3: 'trap-3',
                trap4: 'trap-4',
            };
            GRASS_TILE_KEYS = [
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
            ];
            AssetCatalog = class AssetCatalog {
                constructor(levelIndex) {
                    this.levelIndex = levelIndex;
                    this.frames = new Map();
                }
                async load() {
                    const entries = Object.entries(FILES);
                    const frames = await Promise.all(entries.map(([, file]) => loadSpriteFrame(file)));
                    entries.forEach(([key], index) => this.frames.set(key, frames[index]));
                }
                get(key) {
                    const frame = this.frames.get(key);
                    if (!frame)
                        throw new Error(`Sprite frame not loaded: ${key}`);
                    return frame;
                }
                grassForCell(row, col) {
                    return this.get(GRASS_TILE_KEYS[stableGrassIndex(row, col)]);
                }
                forTile(id) {
                    const kind = EntityCatalog_1.getTileKind(id);
                    if (kind === 'clear')
                        return null;
                    const variants = {
                        sheep: ['sheep', 'sheep2', 'sheep3', 'sheep4', 'sheep5'],
                        wolf: ['wolf', 'wolf2', 'wolf3', 'wolf4', 'wolf5'],
                        village: ['village', 'village2', 'village3', 'village4'],
                        obstacle: ['obstacle', 'obstacle2'],
                        box: ['box', 'box2', 'box3', 'box4'],
                        trap: ['trap', 'trap2', 'trap3', 'trap4'],
                    };
                    const available = variants[kind];
                    const index = kind === 'trap' ? Math.floor(this.levelIndex() / 6) : EntityCatalog_1.getVariantIndex(id);
                    return this.get(available[index % available.length]);
                }
            };
            exports_1("AssetCatalog", AssetCatalog);
        }
    };
});
System.register("chunks:///_virtual/BoardItemFactory.ts",["./rollupPluginModLoBabelHelpers.js","cc","./EntityCatalog.ts","./UiFactory.ts","./BoardItemUI.ts","./BoardItemLogic.ts"],(function(t){var e,n,r,o,a,i,s,c,u,m,l,p,f;return{setters:[function(t){e=t.asyncToGenerator,n=t.regeneratorRuntime},function(t){r=t.cclegacy,o=t.instantiate,a=t.UIOpacity,i=t.Sprite,s=t.UITransform,c=t.resources,u=t.Prefab},function(t){m=t.getTileKind},function(t){l=t.createUiNode},function(t){p=t.BoardItemUI},function(t){f=t.BoardItemLogic}],execute:function(){r._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwy","BoardItemFactory",void 0);var d={sheep:"ui/items/ItemSheep",wolf:"ui/items/ItemWolf",obstacle:"ui/items/ItemObstacle",trap:"ui/items/ItemTrap",village:"ui/items/ItemVillage",box:"ui/items/ItemBox"};t("BoardItemFactory",function(){function t(t){this.prefabs=new Map,this.assets=t}var r=t.prototype;return r.load=function(){var t=e(n().mark((function t(){var e,r=this;return n().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return e=Object.keys(d),t.next=3,Promise.all(e.map((function(t){return new Promise((function(e){c.load(d[t],u,(function(n,o){!n&&o?r.prefabs.set(t,o):console.warn("[BoardItemFactory] optional prefab missing: "+d[t],n),e()}))}))})));case 3:case"end":return t.stop()}}),t)})));return function(){return t.apply(this,arguments)}}(),r.spawn=function(t,e,n,r,o,a,i){var s=m(e);if("clear"===s)return null;var c=this.assets.forTile(e);return c?this.spawnWithFrame(t,s,c,n,r,o,a,i):null},r.spawnWithFrame=function(t,e,n,r,o,a,i,s){var c=this.createItemRoot(t,e),u=new p(c);return new f(u).apply(n,o,a,i,s,r),c},r.createItemRoot=function(t,e){var n,r=this.prefabs.get(e);if(r){var c=o(r);return t.addChild(c),c}var u=l(t,e,1,1);return u.getComponent(a)||u.addComponent(a),l(u,"Icon",1,1).addComponent(i).sizeMode=i.SizeMode.CUSTOM,null==(n=u.getComponent(s))||n.setContentSize(1,1),u},t}());r._RF.pop()}}}));

System.register("chunks:///_virtual/BoardItemLogic.ts",["cc"],(function(t){var i,e,o,n,r;return{setters:[function(t){i=t.cclegacy,e=t.Vec3,o=t.Sprite,n=t.UITransform,r=t.UIOpacity}],execute:function(){i._RF.push({},"b1c2dPk9aZHiaASNFZ4mrxG","BoardItemLogic",void 0);t("BoardItemLogic",function(){function t(t){this.ui=t}return t.prototype.apply=function(t,i,s,u,c,a){var p,h;this.ui.root.name=a,this.ui.root.setPosition(u,c,0),this.ui.root.eulerAngles=new e(0,0,0),this.ui.root.setScale(1,1,1),this.ui.sprite.sizeMode=o.SizeMode.CUSTOM,this.ui.sprite.spriteFrame=t,null==(p=this.ui.icon.getComponent(n))||p.setContentSize(i,s),null==(h=this.ui.root.getComponent(n))||h.setContentSize(i,s),this.ui.root.getComponent(r).opacity=255},t}());i._RF.pop()}}}));

System.register("chunks:///_virtual/BoardItemUI.ts",["cc","./UiBinding.ts"],(function(t){var i,o,e,n;return{setters:[function(t){i=t.cclegacy,o=t.Sprite,e=t.UIOpacity},function(t){n=t.requireNode}],execute:function(){i._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwx","BoardItemUI",void 0);t("BoardItemUI",(function(t){var i;this.root=void 0,this.icon=void 0,this.sprite=void 0,this.root=t,this.icon=null!=(i=t.getChildByName("Icon"))?i:n(t,"Icon");var r=this.icon.getComponent(o);if(!r)throw new Error("Board item "+t.name+" is missing Icon Sprite");this.sprite=r,this.root.getComponent(e)||this.root.addComponent(e)}));i._RF.pop()}}}));

System.register("chunks:///_virtual/BoardView.ts", ["cc", "./EntityCatalog.ts", "./ViewportRules.ts", "./UiFactory.ts"], function (exports_1, context_1) {
    "use strict";
    var cc_1, EntityCatalog_1, ViewportRules_1, UiFactory_1, MAX_VISIBLE_CELLS, BOARD_RENDER_SCALE, KEY_DIRECTIONS, BoardView;
    var __moduleName = context_1 && context_1.id;
    return {
        setters: [
            function (cc_1_1) {
                cc_1 = cc_1_1;
            },
            function (EntityCatalog_1_1) {
                EntityCatalog_1 = EntityCatalog_1_1;
            },
            function (ViewportRules_1_1) {
                ViewportRules_1 = ViewportRules_1_1;
            },
            function (UiFactory_1_1) {
                UiFactory_1 = UiFactory_1_1;
            }
        ],
        execute: function () {
            exports_1("MAX_VISIBLE_CELLS", MAX_VISIBLE_CELLS = ViewportRules_1.VIEWPORT_SIZE);
            BOARD_RENDER_SCALE = 1.5;
            KEY_DIRECTIONS = {
                [cc_1.KeyCode.ARROW_UP]: 'up',
                [cc_1.KeyCode.ARROW_DOWN]: 'down',
                [cc_1.KeyCode.ARROW_LEFT]: 'left',
                [cc_1.KeyCode.ARROW_RIGHT]: 'right',
            };
            BoardView = class BoardView {
                constructor(parent, assets, items, options) {
                    this.assets = assets;
                    this.items = items;
                    this.options = options;
                    this.actorNodes = new Map();
                    this.cellNodes = new Map();
                    this.trapNodes = new Map();
                    this.boardPanel = null;
                    this.touchStart = null;
                    this.state = null;
                    this.cellSize = 44;
                    this.gap = 3;
                    this.boardWidth = 0;
                    this.boardHeight = 0;
                    this.cameraOffset = new cc_1.Vec3(0, 0, 0);
                    this.cameraPanStart = null;
                    this.cameraPanOrigin = null;
                    this.cameraPanning = false;
                    this.cameraPanConsumed = false;
                    this.keyboardBound = false;
                    this.frame = UiFactory_1.createUiNode(parent, 'BoardFrame', options.width, options.height);
                    this.border = UiFactory_1.createUiNode(this.frame, 'BoardFrameBorder', options.width, options.height);
                    this.content = UiFactory_1.createUiNode(this.frame, 'BoardWorldRoot', options.width - 16, options.height - 16);
                    this.border.setSiblingIndex(this.content.getSiblingIndex() + 1);
                    this.bindInput();
                }
                render(state) {
                    var _a, _b;
                    this.state = state;
                    this.content.destroyAllChildren();
                    this.actorNodes.clear();
                    this.cellNodes.clear();
                    this.trapNodes.clear();
                    const limit = this.options.editorMode ? 10 : MAX_VISIBLE_CELLS;
                    const sizingRows = Math.min(limit, state.rows);
                    const sizingCols = Math.min(limit, state.cols);
                    this.gap = Math.max(sizingRows, sizingCols) > 7 ? 1 : 2;
                    this.cellSize = Math.floor(Math.min(58 * BOARD_RENDER_SCALE, (this.options.width - 20 - this.gap * (sizingCols - 1)) / sizingCols, (this.options.height - 20 - this.gap * (sizingRows - 1)) / sizingRows));
                    const boardWidth = state.cols * this.cellSize + (state.cols - 1) * this.gap + 16;
                    const boardHeight = state.rows * this.cellSize + (state.rows - 1) * this.gap + 16;
                    this.boardWidth = boardWidth;
                    this.boardHeight = boardHeight;
                    const scrolling = !this.options.editorMode && Math.max(state.rows, state.cols) > limit;
                    if (scrolling) {
                        const span = limit * (this.cellSize + this.gap) - this.gap;
                        this.frame.parent.getComponent(cc_1.UITransform).setContentSize(state.cols > limit ? span : boardWidth - 16, state.rows > limit ? span : boardHeight - 16);
                        const sheep = ViewportRules_1.chooseFollowSheep(state);
                        if (sheep)
                            this.cameraOffset = this.followOffset(sheep.row, sheep.col, state);
                    }
                    this.frame.getComponent(cc_1.UITransform).setContentSize(boardWidth, boardHeight);
                    this.content.getComponent(cc_1.UITransform).setContentSize(boardWidth, boardHeight);
                    const viewport = this.frame.parent;
                    const size = viewport.getComponent(cc_1.UITransform);
                    const rimWidth = scrolling ? size.width + 16 : boardWidth;
                    const rimHeight = scrolling ? size.height + 16 : boardHeight;
                    this.border.setParent(scrolling ? viewport.parent : this.frame);
                    this.border.getComponent(cc_1.UITransform).setContentSize(rimWidth, rimHeight);
                    UiFactory_1.drawPanel(this.border, rimWidth - 2, rimHeight - 2, {
                        fill: new cc_1.Color(0, 0, 0, 0),
                        stroke: new cc_1.Color(91, 52, 39),
                        lineWidth: 2.5,
                        radius: 8,
                    });
                    const mapWidth = boardWidth;
                    const mapHeight = boardHeight;
                    const boardPanel = UiFactory_1.createUiNode(this.content, 'BoardPanel', mapWidth, mapHeight);
                    const mapBase = UiFactory_1.createPanel(boardPanel, 'MapBase', mapWidth, mapHeight, 0, 0, {
                        fill: new cc_1.Color(125, 168, 86),
                        stroke: new cc_1.Color(85, 59, 40),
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
                            const cell = UiFactory_1.createUiNode(boardPanel, `Cell-${row}-${col}`, this.cellSize, this.cellSize, position.x, position.y);
                            this.createGrassTile(cell, row, col);
                            this.cellNodes.set(key, cell);
                            if (this.options.onCellPress) {
                                cell.on(cc_1.Node.EventType.TOUCH_END, (event) => {
                                    var _a, _b;
                                    event.propagationStopped = true;
                                    if (this.cameraPanning || this.cameraPanConsumed)
                                        return;
                                    (_b = (_a = this.options).onCellPress) === null || _b === void 0 ? void 0 : _b.call(_a, row, col);
                                });
                            }
                            const terrain = trap !== null && trap !== void 0 ? trap : village;
                            if (this.options.editorMode) {
                                const tileId = (_b = (_a = state.level.map[row]) === null || _a === void 0 ? void 0 : _a[col]) !== null && _b !== void 0 ? _b : 0;
                                if (tileId !== 0)
                                    this.createEditorCellArt(cell, tileId);
                            }
                            else if (terrain) {
                                const icon = this.items.spawn(cell, terrain.id, `Terrain-${terrain.id}`, this.cellSize * 0.9, this.cellSize * 0.9, 0, 0);
                                if (trap && icon)
                                    this.trapNodes.set(key, icon);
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
                center() {
                    this.cameraOffset = new cc_1.Vec3();
                    this.updateCameraPosition();
                }
                focusCell(row, col, state) {
                    this.cameraOffset = this.positionFor(row, col, state).negative();
                    this.updateCameraPosition();
                }
                async animateTurn(resolution, onLanding) {
                    var _a, _b;
                    if (!this.state)
                        return;
                    const state = this.state;
                    const distance = Math.max(0, ...resolution.movements.map(({ from, to }) => Math.abs(from.row - to.row) + Math.abs(from.col - to.col)));
                    const duration = Math.min(0.34, 0.12 + distance * 0.033);
                    const phaseOne = resolution.movements.flatMap((movement) => {
                        const node = this.actorNodes.get(movement.key);
                        if (!node || (movement.to.row === movement.from.row && movement.to.col === movement.from.col))
                            return [];
                        const horizontal = movement.to.col !== movement.from.col;
                        const stretch = horizontal ? new cc_1.Vec3(1.1, 0.91, 1) : new cc_1.Vec3(0.91, 1.1, 1);
                        cc_1.tween(node).to(duration * 0.45, { scale: stretch }).to(duration * 0.55, { scale: cc_1.Vec3.ONE }).start();
                        return [this.tweenPosition(node, this.positionFor(movement.to.row, movement.to.col, state), duration)];
                    });
                    if (Math.max(state.rows, state.cols) > MAX_VISIBLE_CELLS && !this.cameraPanning) {
                        const sheep = (_a = ViewportRules_1.chooseFollowSheep(resolution.state, resolution)) !== null && _a !== void 0 ? _a : ViewportRules_1.chooseFollowSheep(state, resolution);
                        const move = resolution.movements.find(item => item.key === (sheep === null || sheep === void 0 ? void 0 : sheep.key));
                        if (move && (move.from.row !== move.to.row || move.from.col !== move.to.col)) {
                            const target = this.followOffset(move.to.row, move.to.col, state);
                            phaseOne.push(this.tweenPosition(this.frame, target, duration).then(() => {
                                this.cameraOffset = target;
                            }));
                        }
                    }
                    await Promise.all(phaseOne);
                    onLanding();
                    const effects = [];
                    resolution.events.escaped.forEach((key) => {
                        const node = this.actorNodes.get(key);
                        if (node)
                            effects.push(this.tweenEnterVillage(node));
                    });
                    const trapped = new Set([...resolution.events.trappedSheep, ...resolution.events.trappedWolves]);
                    resolution.movements.forEach(({ key, to }) => {
                        if (!trapped.has(key))
                            return;
                        const node = this.actorNodes.get(key);
                        const trap = this.trapNodes.get(this.positionKey(to.row, to.col));
                        if (node)
                            effects.push(this.tweenTrapDeath(node, trap));
                    });
                    resolution.events.attacks.forEach((attack) => {
                        const wolf = this.actorNodes.get(attack.wolfKey);
                        const sheep = this.actorNodes.get(attack.targetKey);
                        if (wolf && sheep) {
                            effects.push(this.tweenWolfAttack(wolf, sheep, this.positionFor(attack.to.row, attack.to.col, this.state)));
                        }
                        else if (sheep) {
                            effects.push(this.tweenDisappear(sheep, 0.22));
                        }
                    });
                    await Promise.all(effects);
                    const { escaped, trappedSheep, trappedWolves, eaten } = resolution.events;
                    for (const key of [...escaped, ...trappedSheep, ...trappedWolves, ...eaten]) {
                        (_b = this.actorNodes.get(key)) === null || _b === void 0 ? void 0 : _b.destroy();
                        this.actorNodes.delete(key);
                    }
                    for (const [key, icon] of this.trapNodes) {
                        if (resolution.state.traps.some(t => this.positionKey(t.row, t.col) === key))
                            continue;
                        icon.destroy();
                        this.trapNodes.delete(key);
                    }
                    this.state = resolution.state;
                    this.updateRenderedPositions(this.state);
                }
                updateRenderedPositions(state) {
                    var _a;
                    for (const entity of [...state.obstacles, ...state.boxes, ...state.sheep, ...state.wolves]) {
                        (_a = this.actorNodes.get(entity.key)) === null || _a === void 0 ? void 0 : _a.setPosition(this.positionFor(entity.row, entity.col, state));
                    }
                    this.updateCameraPosition();
                }
                updateCameraPosition() {
                    var _a;
                    this.cameraOffset = this.clampCameraOffset(this.cameraOffset);
                    this.frame.setPosition(this.cameraOffset);
                    (_a = this.boardPanel) === null || _a === void 0 ? void 0 : _a.setPosition(0, 0, 0);
                }
                decorateMapBase(node, width, height) {
                    const graphics = node.getComponent(cc_1.Graphics);
                    if (!graphics)
                        return;
                    for (const [inset, thickness, color] of [
                        [4, 5, new cc_1.Color(208, 133, 63)],
                        [3, 1.5, new cc_1.Color(255, 218, 130)],
                        [7, 2, new cc_1.Color(96, 70, 40)],
                    ]) {
                        graphics.strokeColor = color;
                        graphics.lineWidth = thickness;
                        graphics.roundRect(-width / 2 + inset, -height / 2 + inset, width - inset * 2, height - inset * 2, Math.max(1, 8 - inset));
                        graphics.stroke();
                    }
                    graphics.fillColor = new cc_1.Color(255, 234, 159);
                    for (const x of [-1, 1])
                        for (const y of [-1, 1]) {
                            graphics.circle(x * (width / 2 - 5), y * (height / 2 - 5), 1.6);
                            graphics.fill();
                        }
                }
                async animateRestore(target) {
                    if (!this.state)
                        return;
                    const targetEntities = new Map([...target.sheep, ...target.wolves, ...target.obstacles, ...target.boxes].map((entity) => [entity.key, entity]));
                    const restoredKeys = [...targetEntities.keys()].filter((key) => !this.actorNodes.has(key));
                    const moves = [];
                    this.actorNodes.forEach((node, key) => {
                        const targetEntity = targetEntities.get(key);
                        if (targetEntity) {
                            moves.push(this.tweenPosition(node, this.positionFor(targetEntity.row, targetEntity.col, target), 0.28));
                        }
                        else {
                            moves.push(this.tweenDisappear(node, 0.22));
                        }
                    });
                    await Promise.all(moves);
                    this.render(target);
                    const fades = restoredKeys.flatMap((key) => {
                        var _a;
                        const node = this.actorNodes.get(key);
                        if (!node)
                            return [];
                        const opacity = (_a = node.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : node.addComponent(cc_1.UIOpacity);
                        opacity.opacity = 0;
                        node.setScale(0.85, 0.85, 1);
                        return [new Promise((resolve) => {
                                cc_1.tween(opacity).to(0.22, { opacity: 255 }).start();
                                cc_1.tween(node).to(0.22, { scale: cc_1.Vec3.ONE }).call(() => resolve()).start();
                            })];
                    });
                    await Promise.all(fades);
                }
                getCellWorldPosition(row, col) {
                    const node = this.cellNodes.get(this.positionKey(row, col));
                    return node ? node.getWorldPosition(new cc_1.Vec3()) : null;
                }
                getCellSize() {
                    return this.cellSize;
                }
                getMinimapNode() {
                    return null;
                }
                resolveGuideTarget(name) {
                    return null;
                }
                updateEditorCell(row, col, id, state) {
                    var _a;
                    if (!this.options.editorMode)
                        return;
                    this.state = state;
                    const cell = this.cellNodes.get(this.positionKey(row, col));
                    if (!cell)
                        return;
                    (_a = cell.getChildByName('EditorCellArt')) === null || _a === void 0 ? void 0 : _a.destroy();
                    if (id !== 0)
                        this.createEditorCellArt(cell, id);
                }
                createGrassTile(cell, row, col) {
                    const size = this.cellSize;
                    UiFactory_1.createSprite(cell, 'GrassTile', this.assets.grassForCell(row, col), size, size);
                }
                createEditorCellArt(cell, id) {
                    let size = this.cellSize * 0.9;
                    if (this.isFullCellObstacle(id))
                        size = this.cellSize;
                    else if (EntityCatalog_1.getTileKind(id) === 'obstacle' && EntityCatalog_1.getVariantIndex(id) === 1)
                        size = this.cellSize * 0.95;
                    this.items.spawn(cell, id, 'EditorCellArt', size, size, 0, 0);
                }
                isFullCellObstacle(id) {
                    return EntityCatalog_1.getTileKind(id) === 'obstacle' && EntityCatalog_1.getVariantIndex(id) === 0;
                }
                createActor(parent, entity, state) {
                    const position = this.positionFor(entity.row, entity.col, state);
                    const size = this.actorSize(entity);
                    const node = this.items.spawn(parent, entity.id, `Actor-${entity.key}`, size, size, position.x, position.y);
                    if (!node)
                        return;
                    this.actorNodes.set(entity.key, node);
                }
                actorSize(entity) {
                    if (entity.kind === 'obstacle' && EntityCatalog_1.getVariantIndex(entity.id) === 0)
                        return this.cellSize;
                    if (entity.kind === 'obstacle' && EntityCatalog_1.getVariantIndex(entity.id) === 1)
                        return this.cellSize * 0.95;
                    if (entity.kind === 'obstacle' || entity.kind === 'box')
                        return this.cellSize * 0.86;
                    return this.cellSize * 0.9;
                }
                dispose() {
                    if (!this.keyboardBound)
                        return;
                    cc_1.input.off(cc_1.Input.EventType.KEY_DOWN, this.onKeyDown, this);
                    this.keyboardBound = false;
                }
                followOffset(row, col, state) {
                    const origin = ViewportRules_1.viewportAround({ row, col }, state.rows, state.cols);
                    const stride = this.cellSize + this.gap;
                    return new cc_1.Vec3((Math.max(0, state.cols - MAX_VISIBLE_CELLS) / 2 - origin.col) * stride, (origin.row - Math.max(0, state.rows - MAX_VISIBLE_CELLS) / 2) * stride, 0);
                }
                clampCameraOffset(offset) {
                    const host = this.frame.parent.getComponent(cc_1.UITransform);
                    const padding = this.options.editorMode ? 0 : 16;
                    const maxX = Math.max(0, (this.boardWidth - padding - host.width) / 2);
                    const maxY = Math.max(0, (this.boardHeight - padding - host.height) / 2);
                    return new cc_1.Vec3(Math.max(-maxX, Math.min(maxX, offset.x)), Math.max(-maxY, Math.min(maxY, offset.y)), 0);
                }
                touchCenter(event) {
                    const touches = event.getAllTouches();
                    if (touches.length < 2)
                        return null;
                    const first = touches[0].getUILocation();
                    const second = touches[1].getUILocation();
                    return new cc_1.Vec2((first.x + second.x) / 2, (first.y + second.y) / 2);
                }
                startCameraPan(event) {
                    const center = this.touchCenter(event);
                    if (!center)
                        return false;
                    this.cameraPanStart = center;
                    this.cameraPanOrigin = this.cameraOffset.clone();
                    this.cameraPanning = true;
                    this.cameraPanConsumed = true;
                    this.touchStart = null;
                    event.propagationStopped = true;
                    return true;
                }
                updateCameraPan(event) {
                    if (!this.cameraPanning || !this.cameraPanStart || !this.cameraPanOrigin)
                        return false;
                    const center = this.touchCenter(event);
                    if (!center) {
                        this.cameraPanning = false;
                        return true;
                    }
                    const scale = this.frame.worldScale;
                    this.cameraOffset = this.clampCameraOffset(new cc_1.Vec3(this.cameraPanOrigin.x + (center.x - this.cameraPanStart.x) / scale.x, this.cameraPanOrigin.y + (center.y - this.cameraPanStart.y) / scale.y, 0));
                    this.frame.setPosition(this.cameraOffset);
                    event.propagationStopped = true;
                    return true;
                }
                endCameraPan() {
                    this.cameraPanning = false;
                    this.cameraPanConsumed = false;
                    this.cameraPanStart = null;
                    this.cameraPanOrigin = null;
                    this.touchStart = null;
                }
                bindInput() {
                    const surface = this.frame.parent;
                    surface.on(cc_1.Node.EventType.TOUCH_START, (event) => {
                        if (this.startCameraPan(event))
                            return;
                        this.endCameraPan();
                        if (!this.options.onSwipe)
                            return;
                        this.touchStart = event.getUILocation();
                    });
                    surface.on(cc_1.Node.EventType.TOUCH_MOVE, (event) => {
                        if (this.updateCameraPan(event))
                            return;
                        this.startCameraPan(event);
                    });
                    const finishSwipe = (event) => {
                        var _a, _b;
                        if (this.cameraPanning || this.cameraPanConsumed) {
                            this.cameraPanning = false;
                            return;
                        }
                        if (!this.options.onSwipe)
                            return;
                        if (!this.touchStart)
                            return;
                        const end = event.getUILocation();
                        const dx = end.x - this.touchStart.x;
                        const dy = end.y - this.touchStart.y;
                        this.touchStart = null;
                        if (Math.max(Math.abs(dx), Math.abs(dy)) < 30)
                            return;
                        const direction = Math.abs(dx) > Math.abs(dy)
                            ? (dx > 0 ? 'right' : 'left')
                            : (dy > 0 ? 'up' : 'down');
                        (_b = (_a = this.options).onSwipe) === null || _b === void 0 ? void 0 : _b.call(_a, direction);
                    };
                    surface.on(cc_1.Node.EventType.TOUCH_END, finishSwipe);
                    surface.on(cc_1.Node.EventType.TOUCH_CANCEL, finishSwipe);
                    if (this.options.onSwipe) {
                        cc_1.input.on(cc_1.Input.EventType.KEY_DOWN, this.onKeyDown, this);
                        this.keyboardBound = true;
                    }
                }
                onKeyDown(event) {
                    var _a, _b;
                    const direction = KEY_DIRECTIONS[event.keyCode];
                    if (!direction)
                        return;
                    (_b = (_a = this.options).onSwipe) === null || _b === void 0 ? void 0 : _b.call(_a, direction);
                }
                positionFor(row, col, state) {
                    const stride = this.cellSize + this.gap;
                    return new cc_1.Vec3((col - (state.cols - 1) / 2) * stride, ((state.rows - 1) / 2 - row) * stride, 0);
                }
                positionKey(row, col) {
                    return `${row},${col}`;
                }
                tweenPosition(node, position, duration) {
                    return new Promise((resolve) => {
                        cc_1.tween(node).to(duration, { position }, { easing: 'cubicOut' }).call(() => resolve()).start();
                    });
                }
                tweenDisappear(node, duration) {
                    var _a;
                    const opacity = (_a = node.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : node.addComponent(cc_1.UIOpacity);
                    return new Promise((resolve) => {
                        cc_1.tween(opacity).to(duration, { opacity: 0 }).start();
                        cc_1.tween(node)
                            .to(duration, { scale: new cc_1.Vec3(0.2, 0.2, 1) }, { easing: 'cubicIn' })
                            .call(() => resolve())
                            .start();
                    });
                }
                tweenEnterVillage(node) {
                    var _a;
                    const opacity = (_a = node.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : node.addComponent(cc_1.UIOpacity);
                    const start = node.position.clone();
                    return new Promise((resolve) => {
                        cc_1.tween(node)
                            .to(0.12, {
                            position: new cc_1.Vec3(start.x, start.y + this.cellSize * 0.18, 0),
                            scale: new cc_1.Vec3(1.12, 1.12, 1),
                        }, { easing: 'quadOut' })
                            .to(0.24, {
                            position: new cc_1.Vec3(start.x, start.y - this.cellSize * 0.08, 0),
                            scale: new cc_1.Vec3(0.12, 0.12, 1),
                        }, { easing: 'quadIn' })
                            .call(() => resolve())
                            .start();
                        cc_1.tween(opacity).delay(0.14).to(0.22, { opacity: 0 }).start();
                    });
                }
                tweenTrapDeath(node, trap) {
                    if (!trap)
                        return this.tweenDisappear(node, 0.3);
                    trap.setParent(node.parent, true);
                    node.setSiblingIndex(-1);
                    return new Promise((resolve) => {
                        cc_1.tween(node)
                            .to(0.19, { scale: new cc_1.Vec3(0.54, 0.54, 1) }, { easing: 'quadIn' })
                            .to(0.12, { scale: new cc_1.Vec3(0, 0, 1) }, { easing: 'quadIn' })
                            .start();
                        cc_1.tween(trap)
                            .to(0.19, { scale: new cc_1.Vec3(1.38, 1.38, 1) }, { easing: 'quadOut' })
                            .to(0.12, { scale: new cc_1.Vec3(1.12, 0.86, 1) }, { easing: 'quadIn' })
                            .to(0.16, { scale: new cc_1.Vec3(0, 0, 1) }, { easing: 'quadIn' })
                            .call(() => resolve())
                            .start();
                    });
                }
                tweenWolfAttack(wolf, sheep, target) {
                    var _a;
                    const sheepOpacity = (_a = sheep.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : sheep.addComponent(cc_1.UIOpacity);
                    const wolfStart = wolf.position.clone();
                    const sheepStart = sheep.position.clone();
                    const recoil = new cc_1.Vec3(wolfStart.x + (wolfStart.x - target.x) * 0.18, wolfStart.y + (wolfStart.y - target.y) * 0.18, 0);
                    return new Promise((resolve) => {
                        cc_1.tween(wolf)
                            .to(0.10, { position: recoil, scale: new cc_1.Vec3(0.92, 1.08, 1) }, { easing: 'quadOut' })
                            .to(0.14, { position: target, scale: new cc_1.Vec3(1.18, 0.88, 1) }, { easing: 'cubicIn' })
                            .to(0.10, { scale: cc_1.Vec3.ONE }, { easing: 'quadOut' })
                            .call(() => resolve())
                            .start();
                        cc_1.tween(sheep)
                            .delay(0.10)
                            .to(0.05, { position: new cc_1.Vec3(sheepStart.x - 3, sheepStart.y + 2, 0) })
                            .to(0.05, { position: new cc_1.Vec3(sheepStart.x + 3, sheepStart.y - 2, 0) })
                            .to(0.14, { scale: new cc_1.Vec3(0.08, 0.08, 1) }, { easing: 'cubicIn' })
                            .start();
                        cc_1.tween(sheepOpacity).delay(0.17).to(0.17, { opacity: 0 }).start();
                    });
                }
            };
            exports_1("BoardView", BoardView);
        }
    };
});
System.register("chunks:///_virtual/EditorScreenLogic.ts",["./rollupPluginModLoBabelHelpers.js","cc","./EntityCatalog.ts","./GameRules.ts","./LevelEditorRules.ts","./BoardView.ts","./UiFactory.ts","./UiBinding.ts","./UiLayerLevel.ts","./UiLogicBase.ts"],(function(e){var t,i,r,o,s,n,a,l,d,u,c,h,f,p,E,v,b,g,S,M,m,w,R,L,y,P,C,G;return{setters:[function(e){t=e.inheritsLoose,i=e.asyncToGenerator,r=e.regeneratorRuntime},function(e){o=e.cclegacy,s=e.UITransform,n=e.Mask,a=e.Label,l=e.Color},function(e){d=e.SHEEP_IDS,u=e.WOLF_IDS,c=e.VILLAGE_IDS,h=e.OBSTACLE_IDS,f=e.BOX_IDS,p=e.TRAP_IDS},function(e){E=e.createInitialState},function(e){v=e.buildLevel,b=e.placeTile,g=e.clampEditorSize,S=e.resizeMap,M=e.createEmptyMap,m=e.exportLevelJson},function(e){w=e.BoardView},function(e){R=e.bindButton,L=e.createPanel,y=e.createSprite},function(e){P=e.requireNode},function(e){C=e.UiLayerLevel},function(e){G=e.UiLogicBase}],execute:function(){o._RF.push({},"b1c2dPk9aZHiaASNFZ4mrxD","EditorScreenLogic",void 0);var k=e("EDITOR_GROUPS",[{key:"sheep",label:"小羊",tools:d.slice(0,5).map((function(e,t){return{label:"羊"+(t+1),id:e}}))},{key:"wolf",label:"野狼",tools:u.slice(0,5).map((function(e,t){return{label:"狼"+(t+1),id:e}}))},{key:"village",label:"羊村",tools:c.slice(0,4).map((function(e,t){return{label:"羊村"+(t+1),id:e}}))},{key:"obstacle",label:"障碍",tools:[{label:"池塘",id:h[0]},{label:"树林",id:h[1]}]},{key:"box",label:"箱子",tools:f.slice(0,4).map((function(e,t){return{label:"箱子"+(t+1),id:e}}))},{key:"trap",label:"陷阱",tools:[{label:"陷阱",id:p[0]}]}]);e("EditorScreenLogic",function(e){function o(t,i,r,o,s){var n;return(n=e.call(this,C.View)||this).board=null,n.ui=null,n.editorRows=6,n.editorCols=6,n.editorGoal=1,n.editorMap=M(6,6),n.selectedEditorGroup="sheep",n.selectedEditorId=d[0],n.editorMessage="",n.editorScreenRefreshScheduled=!1,n.editorPaletteRefreshScheduled=!1,n.assets=t,n.items=i,n.sounds=r,n.store=o,n.actions=s,n}t(o,e);var u=o.prototype;return u.attach=function(e){this.ui=e},u.loadSavedLevel=function(){var e,t,i=this.store.loadCustomLevel();i&&(this.editorMap=i.map.map((function(e){return[].concat(e)})),this.editorRows=i.map.length,this.editorCols=null!=(e=null==(t=i.map[0])?void 0:t.length)?e:1,this.editorGoal=i.goal)},u.bind=function(){var e=this;if(!this.ui)throw new Error("EditorScreenLogic requires attach() before bind()");var t=this.ui;t.goalValue.string="目标 "+this.editorGoal,t.rowsValue.string="行 "+this.editorRows,t.colsValue.string="列 "+this.editorCols,R(t.homeButton,(function(){return e.actions.onHome()})),R(P(t.top,"GoalMinus"),(function(){return e.changeEditorGoal(-1)})),R(P(t.top,"GoalPlus"),(function(){return e.changeEditorGoal(1)})),R(P(t.top,"RowsMinus"),(function(){return e.changeEditorSize(-1,0)})),R(P(t.top,"RowsPlus"),(function(){return e.changeEditorSize(1,0)})),R(P(t.top,"ColsMinus"),(function(){return e.changeEditorSize(0,-1)})),R(P(t.top,"ColsPlus"),(function(){return e.changeEditorSize(0,1)})),R(P(t.top,"ResizeMap"),(function(){var t;return null==(t=e.board)?void 0:t.center()})),R(P(t.top,"ClearButton"),(function(){return e.clearEditor()})),R(P(t.top,"PlayButton"),(function(){return e.actions.onPlay(e.buildEditorLevel())})),R(P(t.top,"SaveButton"),(function(){e.saveEditorLevel()}));var i=t.boardHost.getComponent(s);t.boardHost.addComponent(n),this.board=new w(t.boardHost,this.assets,this.items,{width:i.width,height:i.height,editorMode:!0,onCellPress:function(t,i){return e.placeEditorTile(t,i)}}),this.renderEditorBoard(),k.forEach((function(i){R(P(t.editorTabs,"Tab-"+i.key),(function(){e.selectedEditorGroup=i.key,e.selectedEditorId=i.tools[0].id,e.editorMessage="已切换："+i.label,e.scheduleEditorPaletteRefresh()}))})),this.refreshEditorPalette(),this.updateEditorMessage()},u.buildEditorLevel=function(){return v(this.editorMap,this.editorGoal,0,"自定义关卡")},u.refreshEditorPalette=function(){var e;if(null!=(e=this.ui)&&e.bottom.isValid){this.ui.palette.destroyAllChildren();for(var t=0,i=k;t<i.length;t++){var r=i[t];P(this.ui.editorTabs,"Tab-"+r.key).getComponent(a).color=r.key===this.selectedEditorGroup?new l(255,213,91):new l(239,249,230)}this.buildEditorPalette(this.ui.palette),this.updateEditorMessage()}},u.scheduleEditorPaletteRefresh=function(){var e=this;this.editorPaletteRefreshScheduled||(this.editorPaletteRefreshScheduled=!0,this.actions.scheduleOnce((function(){var t;e.editorPaletteRefreshScheduled=!1,null!=(t=e.ui)&&t.bottom.isValid&&e.actions.isEditorActive()&&e.refreshEditorPalette()})))},u.scheduleEditorScreenRefresh=function(){var e=this;this.editorScreenRefreshScheduled||(this.editorScreenRefreshScheduled=!0,this.actions.scheduleOnce((function(){e.editorScreenRefreshScheduled=!1,e.actions.isEditorActive()&&e.actions.onRebuild()})))},u.renderEditorBoard=function(){this.board&&this.board.render(E(v(this.editorMap,this.editorGoal,0,"自定义关卡")))},u.buildEditorPalette=function(e){var t,i=this,r=null!=(t=k.find((function(e){return e.key===i.selectedEditorGroup})))?t:k[0],o=52*-(r.tools.length-1)/2;r.tools.forEach((function(t,r){var s=t.id===i.selectedEditorId,n=L(e,"Tool-"+t.id,46,44,o+52*r,0,{fill:s?new l(255,238,165,70):new l(255,255,255,0),stroke:s?new l(255,246,178,250):new l(255,255,255,0),lineWidth:s?3:0,radius:4}),a=i.assets.forTile(t.id);a&&y(n,"ToolArt-"+t.id,a,40,40),R(n,(function(){i.selectedEditorId=t.id,i.editorMessage=t.id?"已选择："+t.label:"已选择：擦除",i.scheduleEditorPaletteRefresh()}))}))},u.placeEditorTile=function(e,t){var i,r,o;this.sounds.play("click",.55);var s=0===(null!=(i=null==(r=this.editorMap[e])?void 0:r[t])?i:0)?this.selectedEditorId:0;this.editorMap=b(this.editorMap,e,t,s);var n=E(this.buildEditorLevel());null==(o=this.board)||o.updateEditorCell(e,t,s,n),this.editorMessage=0===s?"已清除当前格子":"已放置角色",this.updateEditorMessage()},u.changeEditorGoal=function(e){this.editorGoal=Math.min(10,Math.max(1,this.editorGoal+e)),this.editorMessage="逃离目标："+this.editorGoal,this.scheduleEditorScreenRefresh()},u.changeEditorSize=function(e,t){var i=g(this.editorRows+e,this.editorRows),r=g(this.editorCols+t,this.editorCols);i===this.editorRows&&r===this.editorCols||(this.editorRows=i,this.editorCols=r,this.editorMap=S(this.editorMap,i,r),this.editorMessage="已生成 "+i+" 行 × "+r+" 列地图",this.scheduleEditorScreenRefresh())},u.clearEditor=function(){this.editorMap=M(this.editorRows,this.editorCols),this.editorMessage="已清空地图",this.renderEditorBoard(),this.updateEditorMessage()},u.updateEditorMessage=function(){var e;null!=(e=this.ui)&&e.message.isValid&&(this.ui.message.string=this.editorMessage)},u.saveEditorLevel=function(){var e=i(r().mark((function e(){var t,i,o=this;return r().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:return t=this.buildEditorLevel(),i=m(t),this.store.saveCustomLevel(t),this.editorMessage="关卡已保存到本机",this.updateEditorMessage(),e.next=7,Promise.race([this.copyText(i),new Promise((function(e){return o.actions.scheduleOnce((function(){return e(!1)}),1)}))]);case 7:e.sent&&(this.editorMessage="关卡已保存，数据已复制到剪贴板",this.updateEditorMessage());case 9:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),u.copyText=function(){var e=i(r().mark((function e(t){var i,o,s;return r().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(s=globalThis,null==(i=s.wx)||!i.setClipboardData){e.next=3;break}return e.abrupt("return",new Promise((function(e){s.wx.setClipboardData({data:t,success:function(){return e(!0)},fail:function(){return e(!1)}})})));case 3:if(null==(o=s.navigator)||null==(o=o.clipboard)||!o.writeText){e.next=13;break}return e.prev=4,e.next=7,s.navigator.clipboard.writeText(t);case 7:return e.abrupt("return",!0);case 10:return e.prev=10,e.t0=e.catch(4),e.abrupt("return",!1);case 13:return e.abrupt("return",!1);case 14:case"end":return e.stop()}}),e,null,[[4,10]])})));return function(t){return e.apply(this,arguments)}}(),o}(G));o._RF.pop()}}}));

System.register("chunks:///_virtual/EditorScreenUI.ts",["cc","./UiBinding.ts"],(function(t){var o,i,e,s;return{setters:[function(t){o=t.cclegacy,i=t.Label},function(t){e=t.contentRoot,s=t.requireNode}],execute:function(){o._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwT","EditorScreenUI",void 0);t("EditorScreenUI",(function(t){this.root=void 0,this.content=void 0,this.top=void 0,this.bottom=void 0,this.homeButton=void 0,this.goalValue=void 0,this.rowsValue=void 0,this.colsValue=void 0,this.boardHost=void 0,this.editorTabs=void 0,this.palette=void 0,this.message=void 0,this.root=t,this.content=e(t),this.top=s(this.content,"TopContainer"),this.bottom=s(this.content,"BottomContainer"),this.homeButton=s(this.top,"HomeButton"),this.goalValue=s(this.top,"GoalValue").getComponent(i),this.rowsValue=s(this.top,"RowsValue").getComponent(i),this.colsValue=s(this.top,"ColsValue").getComponent(i),this.boardHost=s(this.content,"MiddleContainer/BoardHost"),this.editorTabs=s(this.bottom,"EditorTabs"),this.palette=s(this.bottom,"Palette"),this.message=s(this.bottom,"EditorMessage").getComponent(i)}));o._RF.pop()}}}));

System.register("chunks:///_virtual/EntityCatalog.ts",["cc"],(function(e){var t;return{setters:[function(e){t=e.cclegacy}],execute:function(){e({getTileKind:_,getVariantIndex:function(e){var t=_(e),c={sheep:a,wolf:n,obstacle:r,trap:s,village:i,box:o}[t];return c?Math.max(0,c.indexOf(e)):0}}),t._RF.push({},"bea8fCrz7xCmqrrRPRs7eo8","EntityCatalog",void 0);var a=e("SHEEP_IDS",[10,11,12,13,14,15,16,17,18,19]),n=e("WOLF_IDS",[20,21,22,23,24,25,26,27,28,29]),r=e("OBSTACLE_IDS",[30,31]),s=e("TRAP_IDS",[40,41,42,43,44,45,46,47,48,49]),i=e("VILLAGE_IDS",[50,51,52,53,54,55,56,57,58,59]),o=e("BOX_IDS",[60,61,62,63,64,65,66,67,68,69]),c=new Set(a),S=new Set(n),l=new Set(r),u=new Set(s),h=new Set(i),f=new Set(o);function _(e){return c.has(e)?"sheep":S.has(e)?"wolf":l.has(e)?"obstacle":u.has(e)?"trap":h.has(e)?"village":f.has(e)?"box":"clear"}t._RF.pop()}}}));

System.register("chunks:///_virtual/GameApp.ts",["./rollupPluginModLoBabelHelpers.js","cc","./GameRules.ts","./GameDataRepository.ts","./AssetCatalog.ts","./SolarTermWeatherSystem.ts","./ProgressStore.ts","./UiFactory.ts","./SoundManager.ts","./LoadingTransition.ts","./UIButton.ts","./BoardItemFactory.ts","./MainScreenUI.ts","./MainScreenLogic.ts","./GameScreenUI.ts","./GameScreenLogic.ts","./EditorScreenUI.ts","./EditorScreenLogic.ts","./ResultModalUI.ts","./ResultModalLogic.ts","./GuideScreenUI.ts","./GuideScreenLogic.ts","./UiLayerLevel.ts","./ViewManager.ts"],(function(e){var t,i,s,n,r,o,a,h,u,l,c,d,g,p,v,L,f,m,y,w,b,S,x,M,k,C,T,G,I,U,B,H,P,R,E,N,W,z,V,A,D,F,q,_,O;return{setters:[function(e){t=e.applyDecoratedDescriptor,i=e.inheritsLoose,s=e.initializerDefineProperty,n=e.assertThisInitialized,r=e.asyncToGenerator,o=e.regeneratorRuntime},function(e){a=e.cclegacy,h=e._decorator,u=e.Node,l=e.view,c=e.Sprite,d=e.UITransform,g=e.screen,p=e.ResolutionPolicy,v=e.Canvas,L=e.Color,f=e.BlockInputEvents,m=e.Component,y=e.profiler},function(e){w=e.createInitialState,b=e.cloneGameState,S=e.resolveTurn},function(e){x=e.GameDataRepository},function(e){M=e.AssetCatalog},function(e){k=e.SolarTermWeatherSystem},function(e){C=e.ProgressStore},function(e){T=e.createPanel,G=e.createLabel,I=e.createUiNode},function(e){U=e.SoundManager},function(e){B=e.LoadingTransition},function(e){H=e.UIButton},function(e){P=e.BoardItemFactory},function(e){R=e.MainScreenUI},function(e){E=e.MainScreenLogic},function(e){N=e.GameScreenUI},function(e){W=e.GameScreenLogic},function(e){z=e.EditorScreenUI},function(e){V=e.EditorScreenLogic},function(e){A=e.ResultModalUI},function(e){D=e.ResultModalLogic},function(e){F=e.GuideScreenUI},function(e){q=e.GuideScreenLogic},function(e){_=e.UiLayerLevel},function(e){O=e.ViewManager}],execute:function(){var J,j,X,K,Q,Y,Z,$,ee,te,ie,se,ne,re;a._RF.push({},"20ac2h02kBJSKnSjl3oEA/T","GameApp",void 0);var oe=1080,ae=1920,he=Math.min(oe/430,2.526315789473684),ue=h.ccclass,le=h.property;e("GameApp",(J=ue("GameApp"),j=le(u),X=le(u),K=le(u),Q=le(u),Y=le(u),J((ee=t(($=function(e){function t(){for(var t,i=arguments.length,r=new Array(i),o=0;o<i;o++)r[o]=arguments[o];return t=e.call.apply(e,[this].concat(r))||this,s(t,"viewLayer",ee,n(t)),s(t,"weatherLayer",te,n(t)),s(t,"popLayer",ie,n(t)),s(t,"guideLayer",se,n(t)),s(t,"transitionCloud",ne,n(t)),s(t,"limitLevelJumpByMaxCompleted",re,n(t)),t.assets=new M(()=>t.currentLevel),t.repository=new x,t.store=new C,t.items=new P(t.assets),t.views=void 0,t.sounds=void 0,t.screenWidth=430,t.screenHeight=760,t.levels=[],t.guides=[],t.currentLevel=0,t.maxUnlockedLevel=0,t.maxCompletedLevels=0,t.seenGuideLevels=new Set,t.state=null,t.playtestLevel=null,t.progressTracking=!0,t.isMoving=!1,t.isTransitioning=!1,t.history=[],t.moves=0,t.gameLogic=null,t.editorLogic=null,t.guideLogic=null,t.mainLogic=null,t.board=null,t.weatherSystem=null,t}i(t,e);var a=t.prototype;return a.start=function(){this.boot()},a.onDestroy=function(){l.off("canvas-resize",this.handleCanvasResize,this),H.setClickSoundPlayer(null),B.dispose(this.transitionCloud)},a.boot=function(){var e=r(o().mark((function e(){var t,i,s,n,r=this;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:return y.hideStats(),e.prev=1,this.updateViewportMetrics(),this.ensureLayerNodes(),this.configureLayerNodes(),this.views=new O(((t={})[_.View]=this.requireLayer(this.viewLayer,"View"),t[_.Pop]=this.requireLayer(this.popLayer,"Pop"),t[_.Guide]=this.requireLayer(this.guideLayer,"Guide"),t)),this.views.prepareMainScreen(this.screenWidth,this.screenHeight),this.sounds=new U(this.node),H.setClickSoundPlayer((function(e){return r.sounds.play("click",e)})),this.transitionCloud&&B.configure(this.transitionCloud,this.node,1296),l.on("canvas-resize",this.handleCanvasResize,this),e.next=13,this.views.load();case 13:return e.next=15,Promise.all([this.repository.loadLevels(),this.repository.loadGuides(),this.assets.load(),this.items.load(),this.sounds.load()]).then((function(e){return[e[0],e[1]]}));case 15:if(i=e.sent,s=i[0],n=i[1],this.levels=s,this.guides=n,0!==this.levels.length){e.next=22;break}throw new Error("No playable levels found");case 22:this.maxCompletedLevels=Math.min(this.store.loadMaxCompletedLevels(),this.levels.length),this.maxUnlockedLevel=Math.min(this.maxCompletedLevels,this.levels.length-1),this.currentLevel=this.resumeLevelIndex(),this.weatherSystem.applyLevel(this.currentLevel+1),this.seenGuideLevels=this.store.loadSeenGuideLevels(),this.state=w(this.levels[this.currentLevel]),this.showStartScreen(),this.sounds.playMusic(),e.next=35;break;case 31:e.prev=31,e.t0=e.catch(1),console.error("[GameApp] boot failed",e.t0),this.showBootError(e.t0 instanceof Error?e.t0.message:String(e.t0));case 35:case"end":return e.stop()}}),e,this,[[1,31]])})));return function(){return e.apply(this,arguments)}}(),a.requireLayer=function(e,t){if(!e)throw new Error("Main scene is missing layer node: "+t);return e},a.ensureLayerNodes=function(){var e,t,i,s=this,n=this.node,r=null!=(e=this.transitionCloud)?e:n.getChildByName("TransitionCloud"),o=function(e,t){if(null!=e&&e.isValid)return e;var i=n.getChildByName(t);if(i)return i;var o=I(n,t,s.screenWidth,s.screenHeight);return r&&o.setSiblingIndex(r.getSiblingIndex()),o};this.viewLayer=o(this.viewLayer,"View"),this.weatherLayer=o(this.weatherLayer,"WeatherSystem"),this.popLayer=o(this.popLayer,"Pop"),this.guideLayer=o(this.guideLayer,"Guide"),this.viewLayer.setSiblingIndex(Math.max(0,(null!=(t=null==r?void 0:r.getSiblingIndex())?t:n.children.length)-4)),this.weatherLayer.setSiblingIndex(this.viewLayer.getSiblingIndex()),this.popLayer.setSiblingIndex(this.viewLayer.getSiblingIndex()+1),this.guideLayer.setSiblingIndex(this.popLayer.getSiblingIndex()+1),r&&r.setSiblingIndex(this.guideLayer.getSiblingIndex()+1),this.weatherSystem=null!=(i=this.weatherLayer.getComponent(k))?i:this.weatherLayer.addComponent(k)},a.configureLayerNodes=function(){var e,t=this.node.getChildByName("Background"),i=null==t||null==(e=t.getComponent(c))||null==(e=e.spriteFrame)?void 0:e.originalSize;if(t&&i){var s=Math.max(this.screenWidth/i.width,this.screenHeight/i.height)*he;t.getComponent(d).setContentSize(i),t.setScale(s,s,1)}for(var n=0,r=[this.viewLayer,this.weatherLayer,this.popLayer,this.guideLayer];n<r.length;n++){var o,a=r[n];if(null!=a&&a.isValid)(null!=(o=a.getComponent(d))?o:a.addComponent(d)).setContentSize(this.screenWidth,this.screenHeight),a.setScale(he,he,1),a.setPosition(0,0,0)}},a.updateViewportMetrics=function(){var e=g.windowSize,t=e.height/e.width>=1.7777777777777777?p.FIXED_WIDTH:p.FIXED_HEIGHT;l.setDesignResolutionSize(oe,ae,t),this.node.getComponent(v).alignCanvasWithScreen=!0;var i=l.getVisibleSize();this.screenWidth=i.width/he,this.screenHeight=i.height/he},a.handleCanvasResize=function(){var e,t,i,s,n,r=this.views.currentViewName;this.updateViewportMetrics(),this.configureLayerNodes(),null==(e=this.weatherSystem)||e.applyLevel(this.currentLevel+1),"UIGame"===r&&null!=(t=this.guideLogic)&&t.active&&(this.closeGuide(!1),this.maybeShowGuide());var o=null==(i=this.popLayer)?void 0:i.getChildByName("UIResultModal");null==o||null==(s=o.getComponent(d))||s.setContentSize(this.screenWidth,this.screenHeight);var a=null==o?void 0:o.getChildByPath("PrefabContent/ModalShade");null==a||null==(n=a.getComponent(d))||n.setContentSize(this.screenWidth,this.screenHeight)},a.showBootError=function(e){var t;this.views||(this.ensureLayerNodes(),this.configureLayerNodes(),this.views=new O(((t={})[_.View]=this.requireLayer(this.viewLayer,"View"),t[_.Pop]=this.requireLayer(this.popLayer,"Pop"),t[_.Guide]=this.requireLayer(this.guideLayer,"Guide"),t)));for(var i=this.views.getLayerRoot(_.View),s=0,n=[].concat(i.children);s<n.length;s++){var r=n[s];this.views.isPersistent(r)?r.active=!1:r.destroy()}T(i,"BootErrorBackground",this.screenWidth,this.screenHeight,0,0,{fill:new L(60,86,53)}),G(i,"BootError","游戏资源加载失败\n"+e,this.screenWidth-40,220,20,new L(255,246,216))},a.showView=function(e){return this.disposeGameScreen(),this.views.show(e,this.screenWidth,this.screenHeight)},a.disposeGameScreen=function(){var e;null==(e=this.gameLogic)||e.dispose(),this.board=null,this.gameLogic=null},a.showStartScreen=function(){var e=this;this.progressTracking=!0,this.playtestLevel=null,this.history=[],this.disposeGameScreen();var t=this.views.show("UIMain",this.screenWidth,this.screenHeight);if(!this.mainLogic){var i=new R(t);this.mainLogic=new E(i,{onStart:function(){e.startMainGame()},onOpenEditor:function(){e.showEditorScreen()}})}this.mainLogic.bind(this.maxCompletedLevels,this.levels.length,this.sounds)},a.startMainGame=function(){var e=r(o().mark((function e(){return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!this.isTransitioning&&0!==this.levels.length){e.next=2;break}return e.abrupt("return");case 2:return this.progressTracking=!0,this.playtestLevel=null,this.currentLevel=this.resumeLevelIndex(),e.next=7,this.transitionToLevel(this.currentLevel);case 7:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),a.resumeLevelIndex=function(){return Math.min(this.maxCompletedLevels,Math.max(0,this.levels.length-1))},a.buildGameScreen=function(){var e,t,i=this;if(this.state){var s=this.showView("UIGame"),n=new N(s);this.gameLogic=new W(n,this.assets,this.items,{onHome:function(){return i.goHome()},onReplay:function(){i.resetLevel()},onPrevious:function(){i.goPreviousLevel()},onNext:function(){i.goNextLevel()},onUndo:function(){i.undoPlaytestMove()},onSwipe:function(e){i.move(e)}}),this.gameLogic.bind({progressTracking:this.progressTracking,levelNumberText:this.progressTracking?"第 "+(this.currentLevel+1)+" 关":"关卡试玩",levelTitle:null!=(e=this.state.level.title)?e:"自定义关卡",state:this.state,sounds:this.sounds,moves:this.moves}),this.board=this.gameLogic.board,null==(t=this.weatherSystem)||t.applyLevel(this.currentLevel+1),this.updateUndoButton()}},a.move=function(){var e=r(o().mark((function e(t){var i,s,n,r,a,h,u,l,c,d=this;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(this.state&&this.board&&this.gameLogic&&"playing"===this.state.status){e.next=2;break}return e.abrupt("return");case 2:if(!(this.isMoving||this.isTransitioning||null!=(i=this.guideLogic)&&i.active)){e.next=4;break}return e.abrupt("return");case 4:if(s=S(this.state,t),n=s.events,r=n.escaped,a=n.attacks,h=n.trappedSheep,u=n.trappedWolves,(l=s.movements.some((function(e){var t=e.from,i=e.to;return t.row!==i.row||t.col!==i.col})))||a.length||r.length||h.length||u.length){e.next=10;break}return this.sounds.play("click",.26),e.abrupt("return");case 10:return this.progressTracking||this.history.push(b(this.state)),this.isMoving=!0,this.updateUndoButton(),l&&this.sounds.play("slide",.66),e.next=16,this.board.animateTurn(s,(function(){r.length&&d.sounds.play("escape",.72),(h.length||u.length)&&d.sounds.play("trap",.66),h.length&&d.sounds.play("death",.52),a.length&&(d.sounds.play("wolf",.56),d.scheduleOnce((function(){return d.sounds.play("eat",.72)}),.2))}));case 16:this.state=s.state,this.gameLogic.updateHud(this.state,++this.moves),this.isMoving=!1,"win"===this.state.status?(this.sounds.play("win",.9),this.progressTracking&&this.recordCompletedLevel(),c=this.progressTracking&&this.currentLevel>=this.levels.length-1,this.showResultModal(this.progressTracking&&!c,"win")):"lose"===this.state.status&&(this.sounds.play("lose",.9),this.showResultModal(!1,h.length&&!a.length?"trap":"wolf")),this.updateUndoButton();case 21:case"end":return e.stop()}}),e,this)})));return function(t){return e.apply(this,arguments)}}(),a.recordCompletedLevel=function(){var e=Math.min(this.currentLevel+1,this.levels.length);e<=this.maxCompletedLevels||(this.maxCompletedLevels=e,this.maxUnlockedLevel=Math.min(e,this.levels.length-1),this.store.saveMaxCompletedLevels(this.maxCompletedLevels))},a.resetLevel=function(){var e=r(o().mark((function e(){return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!this.isMoving&&!this.isTransitioning){e.next=2;break}return e.abrupt("return");case 2:if(this.progressTracking?this.levels[this.currentLevel]:this.playtestLevel){e.next=5;break}return e.abrupt("return");case 5:return e.next=7,this.transitionToLevel(this.currentLevel);case 7:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),a.goPreviousLevel=function(){var e=r(o().mark((function e(){var t,i;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!(!this.progressTracking||this.isMoving||this.isTransitioning||null!=(t=this.guideLogic)&&t.active)){e.next=2;break}return e.abrupt("return");case 2:if(!(this.currentLevel<=0)){e.next=5;break}return null==(i=this.gameLogic)||i.setMessage("已经是第一关"),e.abrupt("return");case 5:return e.next=7,this.transitionToLevel(this.currentLevel-1);case 7:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),a.goNextLevel=function(){var e=r(o().mark((function e(){var t,i,s;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!(!this.progressTracking||this.isMoving||this.isTransitioning||null!=(t=this.guideLogic)&&t.active)){e.next=2;break}return e.abrupt("return");case 2:if(!(this.currentLevel>=this.levels.length-1)){e.next=5;break}return null==(i=this.gameLogic)||i.setMessage("狼来了已经走到终章"),e.abrupt("return");case 5:if(!(this.limitLevelJumpByMaxCompleted&&this.currentLevel>=this.maxUnlockedLevel)){e.next=8;break}return null==(s=this.gameLogic)||s.setMessage("请先通关当前关卡，才能进入下一关"),e.abrupt("return");case 8:return e.next=10,this.transitionToLevel(this.currentLevel+1);case 10:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),a.transitionToLevel=function(){var e=r(o().mark((function e(t){var i=this;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!this.isMoving&&!this.isTransitioning){e.next=2;break}return e.abrupt("return");case 2:return this.isTransitioning=!0,this.sounds.play("transition",.65),this.closeModal(),this.closeGuide(!1),e.prev=6,e.next=9,B.run(r(o().mark((function e(){var s;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:return i.currentLevel=t,(s=i.progressTracking?i.levels[t]:i.playtestLevel)&&(i.state=w(s)),i.history=[],i.moves=0,i.buildGameScreen(),e.next=8,new Promise((function(e){return i.scheduleOnce(e)}));case 8:case"end":return e.stop()}}),e)}))));case 9:return e.prev=9,this.isTransitioning=!1,e.finish(9);case 12:this.maybeShowGuide();case 13:case"end":return e.stop()}}),e,this,[[6,,9,12]])})));return function(t){return e.apply(this,arguments)}}(),a.showResultModal=function(t,result){var i,s=this;this.closeModal();var n=this.views.show("UIResultModal",this.screenWidth,this.screenHeight),r=new A(n);n.addComponent(f),r.content.getChildByName("ModalShade").getComponent(d).setContentSize(this.screenWidth,this.screenHeight),r.hero.spriteFrame=this.assets.get(result==="win"?"heroWin":"heroLose"),new D(r,{onHome:function(){return s.goHome()},onReplay:function(){s.resetLevel()},onNext:function(){s.progressTracking?s.goNextLevel():(s.closeModal(),s.undoPlaytestMove())}}).bind(t||!this.progressTracking,result),this.progressTracking||(r.nextButton.getComponent(c).spriteFrame=this.assets.get("undoButton"))},a.closeModal=function(){this.views.close(_.Pop)},a.goHome=function(){this.isMoving||this.isTransitioning||(this.closeModal(),this.closeGuide(!1),this.progressTracking=!0,this.playtestLevel=null,this.currentLevel=this.resumeLevelIndex(),this.state=w(this.levels[this.currentLevel]),this.showStartScreen())},a.maybeShowGuide=function(){var e=this;if(this.progressTracking&&this.state&&this.board){var t=this.currentLevel+1,i=this.guides.find((function(e){return e.level===t}));if(i&&!this.seenGuideLevels.has(t)){var s=null;if("cell"===i.highlight.type){if(i.highlight.row>=this.state.rows||i.highlight.col>=this.state.cols)return}else if(!(s=this.board.resolveGuideTarget(i.highlight.name)))return;var n=this.views.getLayerRoot(_.Guide),r=this.views.show("UIGuide",this.screenWidth,this.screenHeight),o=new F(r);this.guideLogic=new q(o,this.sounds,this.store,this.seenGuideLevels,this.screenWidth,this.screenHeight,{onClosed:function(){return e.closeGuide(!1)}}),this.guideLogic.bind(i,this.state,this.board,n,s)||this.closeGuide(!1)}}},a.closeGuide=function(e){this.guideLogic&&(e&&this.guideLogic.active&&(this.seenGuideLevels.add(this.guideLogic.active.level),this.store.saveSeenGuideLevels(this.seenGuideLevels)),this.guideLogic=null),this.views.close(_.Guide)},a.updateUndoButton=function(){if(this.gameLogic){var e=!this.progressTracking&&!this.isMoving&&!this.isTransitioning&&this.history.length>0;this.gameLogic.updateUndoButton(e)}},a.undoPlaytestMove=function(){var e=r(o().mark((function e(){var t;return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!(this.progressTracking||this.isMoving||this.isTransitioning)&&this.board&&this.gameLogic){e.next=2;break}return e.abrupt("return");case 2:if(0!==this.history.length){e.next=4;break}return e.abrupt("return");case 4:if(t=this.history.pop()){e.next=7;break}return e.abrupt("return");case 7:return this.isMoving=!0,this.updateUndoButton(),e.next=11,this.board.animateRestore(t);case 11:this.sounds.play("undo",.75),this.state=b(t),this.gameLogic.updateHud(this.state,--this.moves),this.isMoving=!1,this.updateUndoButton();case 16:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),a.showEditorScreen=function(){var e=this;if(!this.isMoving&&!this.isTransitioning){var t=this.showView("UIEditor"),i=new z(t),s={onHome:function(){return e.showStartScreen()},onPlay:function(t){e.playEditorLevel(t)},onRebuild:function(){return e.showEditorScreen()},scheduleOnce:function(t,i){return e.scheduleOnce(t,i)},isEditorActive:function(){return"UIEditor"===e.views.currentViewName}};this.editorLogic||(this.editorLogic=new V(this.assets,this.items,this.sounds,this.store,s),this.editorLogic.loadSavedLevel()),this.editorLogic.attach(i),this.editorLogic.bind(),this.board=this.editorLogic.board}},a.playEditorLevel=function(){var e=r(o().mark((function e(t){return o().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(!this.isMoving&&!this.isTransitioning){e.next=2;break}return e.abrupt("return");case 2:return this.playtestLevel=t,this.progressTracking=!1,this.history=[],e.next=7,this.transitionToLevel(this.currentLevel);case 7:case"end":return e.stop()}}),e,this)})));return function(t){return e.apply(this,arguments)}}(),t}(m)).prototype,"viewLayer",[j],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return null}}),te=t($.prototype,"weatherLayer",[X],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return null}}),ie=t($.prototype,"popLayer",[K],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return null}}),se=t($.prototype,"guideLayer",[Q],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return null}}),ne=t($.prototype,"transitionCloud",[Y],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return null}}),re=t($.prototype,"limitLevelJumpByMaxCompleted",[le],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return!0}}),Z=$))||Z));a._RF.pop()}}}));

System.register("chunks:///_virtual/GameDataRepository.ts",["./rollupPluginModLoBabelHelpers.js","cc","./LevelEditorRules.ts"],(function(e){var t,r,n,i,u,o;return{setters:[function(e){t=e.asyncToGenerator,r=e.regeneratorRuntime},function(e){n=e.cclegacy,i=e.resources,u=e.JsonAsset},function(e){o=e.normalizeLevels}],execute:function(){function l(e){return new Promise((function(t,r){i.load(e,u,(function(n,i){!n&&i?t(i.json):r(null!=n?n:new Error("Missing JSON resource: "+e))}))}))}function a(e){var t=e&&"object"==typeof e?e:null,r=null==t?void 0:t.guides;return Array.isArray(r)?r.flatMap((function(e){var t,r,n,i,u;if(!e||"object"!=typeof e)return[];var o=e,l=Math.floor(Number(o.level)),a=Array.isArray(o.lines)?o.lines.map((function(e){return String(null!=e?e:"").trim()})).filter(Boolean):[];if(!Number.isFinite(l)||l<1||0===a.length)return[];if("minimap"===String(null!=(t=null!=(r=null==(n=o.highlight)?void 0:n.target)?r:o.target)?t:"").trim())return[{level:l,lines:a,highlight:{type:"target",name:"minimap"}}];var s=Math.floor(Number(null==(i=o.highlight)?void 0:i.row)),c=Math.floor(Number(null==(u=o.highlight)?void 0:u.col));return!Number.isFinite(s)||!Number.isFinite(c)||s<0||c<0?[]:[{level:l,lines:a,highlight:{type:"cell",row:s,col:c}}]})):[]}n._RF.push({},"c032elnExlJ/54zU0i1CFLc","GameDataRepository",void 0);e("GameDataRepository",function(){function e(){}var n=e.prototype;return n.loadLevels=function(){var e=t(r().mark((function e(){return r().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:return e.t0=o,e.next=3,l("data/levels");case 3:return e.t1=e.sent,e.abrupt("return",(0,e.t0)(e.t1));case 5:case"end":return e.stop()}}),e)})));return function(){return e.apply(this,arguments)}}(),n.loadGuides=function(){var e=t(r().mark((function e(){return r().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:return e.t0=a,e.next=3,l("data/guides");case 3:return e.t1=e.sent,e.abrupt("return",(0,e.t0)(e.t1));case 5:case"end":return e.stop()}}),e)})));return function(){return e.apply(this,arguments)}}(),e}());n._RF.pop()}}}));

System.register("chunks:///_virtual/GameRules.ts",["./rollupPluginModLoBabelHelpers.js","cc","./EntityCatalog.ts","./GameTypes.ts"],(function(e){var o,a,t,r,n;return{setters:[function(e){o=e.extends,a=e.createForOfIteratorHelperLoose},function(e){t=e.cclegacy},function(e){r=e.getTileKind},function(e){n=e.DIRECTION_VECTORS}],execute:function(){function s(e,o){return e+","+o}function l(e){return o({},e)}function c(e){return o({},e)}function p(e){return o({},e,{level:o({},e.level,{map:e.level.map.map((function(e){return[].concat(e)}))}),sheep:e.sheep.map(l),wolves:e.wolves.map(l),obstacles:e.obstacles.map(l),boxes:e.boxes.map(l),villages:e.villages.map(c),traps:e.traps.map(c)})}function u(e,o,a){return e>=o?"win":a<=0?"lose":"playing"}e({cloneGameState:p,createInitialState:function(e){for(var a=e.map.length,t=a>0?e.map[0].length:0,n=[],s=[],l=[],c=[],p=[],u=[],i=0,h=function(e,o,a,t){return{id:e,row:o,col:a,kind:t,key:t+"-"+i++}},f=0;f<a;f+=1)for(var w=0;w<t;w+=1){var d=e.map[f][w];switch(r(d)){case"sheep":n.push(h(d,f,w,"sheep"));break;case"wolf":s.push(h(d,f,w,"wolf"));break;case"obstacle":l.push(h(d,f,w,"obstacle"));break;case"box":c.push(h(d,f,w,"box"));break;case"village":p.push({id:d,row:f,col:w});break;case"trap":u.push({id:d,row:f,col:w})}}return{level:o({},e,{map:e.map.map((function(e){return[].concat(e)}))}),rows:a,cols:t,goal:e.goal,escapedSheep:0,sheep:n,wolves:s,obstacles:l,boxes:c,villages:p,traps:u,status:"playing"}},gridPositionEquals:function(e,o){return e.row===o.row&&e.col===o.col},resolveTurn:function(e,t,r){void 0===r&&(r=Math.random);if("playing"!==e.status)return{state:p(e),movements:[],events:{escaped:[],eaten:[],trappedSheep:[],trappedWolves:[],attacks:[]}};var i=n[t],h=i[0],f=i[1],w=new Set(e.obstacles.map((function(e){return s(e.row,e.col)}))),d=new Set(e.boxes.map((function(e){return s(e.row,e.col)}))),v=new Set(e.villages.map((function(e){return s(e.row,e.col)}))),m=new Set(e.traps.map((function(e){return s(e.row,e.col)}))),b=[].concat(e.sheep.map(l),e.wolves.map(l),e.boxes.map(l));b.sort((function(e,o){return 0!==f?f>0?o.col-e.col:e.col-o.col:0!==h?h>0?o.row-e.row:e.row-o.row:0}));for(var k,g=new Set,y=[],S=a(b);!(k=S()).done;){var x=k.value,M={row:x.row,col:x.col},R=x.row,E=x.col;for("box"===x.kind&&d.delete(s(R,E));;){var I=R+h,N=E+f;if(I<0||I>=e.rows||N<0||N>=e.cols)break;var T=s(I,N);if(("box"===x.kind?w.has(T)||v.has(T)||m.has(T):w.has(T)||d.has(T)||"wolf"===x.kind&&v.has(T))||g.has(T))break;if(R=I,E=N,"sheep"===x.kind?m.has(T)||v.has(T):"wolf"===x.kind&&m.has(T))break}x.row=R,x.col=E,"box"===x.kind&&d.add(s(R,E)),g.add(s(R,E)),y.push({key:x.key,id:x.id,kind:x.kind,from:M,to:{row:R,col:E}})}for(var C,F=b.filter((function(e){return"sheep"===e.kind})).map(l),G=b.filter((function(e){return"wolf"===e.kind})).map(l),W=b.filter((function(e){return"box"===e.kind})).map(l),_=[],K=[],O=new Set,D={escaped:[],eaten:[],trappedSheep:[],trappedWolves:[],attacks:[]},H=a(F);!(C=H()).done;){var L=C.value,P=s(L.row,L.col);v.has(P)?D.escaped.push(L.key):m.has(P)?(D.trappedSheep.push(L.key),O.add(P)):_.push(L)}for(var j,q=a(G);!(j=q()).done;){var B=j.value,V=s(B.row,B.col);m.has(V)?(D.trappedWolves.push(B.key),O.add(V)):K.push(B)}for(var Z=new Set,z=function(){var e=J[A],o=_.filter((function(o){var a=s(o.row,o.col);return 1===Math.abs(e.row-o.row)+Math.abs(e.col-o.col)&&!Z.has(a)}));if(0===o.length)return 1;var a=o[function(e,o){var a=o(),t=Number.isFinite(a)?a:0;return Math.min(e-1,Math.max(0,Math.floor(t*e)))}(o.length,r)];Z.add(s(a.row,a.col)),D.eaten.push(a.key),D.attacks.push({wolfKey:e.key,targetKey:a.key,targetId:a.id,from:{row:e.row,col:e.col},to:{row:a.row,col:a.col}}),e.row=a.row,e.col=a.col},A=0,J=K;A<J.length;A++)z();var Q=new Set(D.eaten),U=_.filter((function(e){return!Q.has(e.key)})),X=e.escapedSheep+D.escaped.length;return{state:o({},p(e),{escapedSheep:X,sheep:U,wolves:K,obstacles:e.obstacles.map(l),boxes:W,traps:e.traps.filter((function(e){return!O.has(s(e.row,e.col))})).map(c),status:u(X,e.goal,U.length)}),movements:y,events:D}}}),t._RF.push({},"51ca0W7DZhNCbN2lbNuEfSm","GameRules",void 0),t._RF.pop()}}}));

System.register("chunks:///_virtual/GameScreenLogic.ts", ["cc", "./BoardView.ts", "./UiFactory.ts", "./UiLayerLevel.ts", "./UiLogicBase.ts"], function (exports_1, context_1) {
    "use strict";
    var cc_1, BoardView_1, UiFactory_1, UiLayerLevel_1, UiLogicBase_1, GameScreenLogic;
    var __moduleName = context_1 && context_1.id;
    return {
        setters: [
            function (cc_1_1) {
                cc_1 = cc_1_1;
            },
            function (BoardView_1_1) {
                BoardView_1 = BoardView_1_1;
            },
            function (UiFactory_1_1) {
                UiFactory_1 = UiFactory_1_1;
            },
            function (UiLayerLevel_1_1) {
                UiLayerLevel_1 = UiLayerLevel_1_1;
            },
            function (UiLogicBase_1_1) {
                UiLogicBase_1 = UiLogicBase_1_1;
            }
        ],
        execute: function () {
            GameScreenLogic = class GameScreenLogic extends UiLogicBase_1.UiLogicBase {
                constructor(ui, assets, items, actions) {
                    super(UiLayerLevel_1.UiLayerLevel.View);
                    this.ui = ui;
                    this.assets = assets;
                    this.items = items;
                    this.actions = actions;
                    this.board = null;
                }
                bind(options) {
                    options.sounds.bindToggle(this.ui.settingButton);
                    this.ui.previousButton.active = options.progressTracking;
                    this.ui.nextButton.active = options.progressTracking;
                    this.ui.undoButton.active = !options.progressTracking;
                    this.ui.levelNumber.string = options.levelNumberText;
                    this.ui.levelTitle.string = options.levelTitle;
                    UiFactory_1.bindButton(this.ui.homeButton, () => this.actions.onHome());
                    UiFactory_1.bindButton(this.ui.replayButton, () => this.actions.onReplay());
                    if (options.progressTracking) {
                        UiFactory_1.bindButton(this.ui.previousButton, () => this.actions.onPrevious());
                        UiFactory_1.bindButton(this.ui.nextButton, () => this.actions.onNext());
                    }
                    else {
                        UiFactory_1.bindButton(this.ui.undoButton, () => this.actions.onUndo());
                    }
                    this.disposeBoard();
                    const boardSize = this.ui.boardHost.getComponent(cc_1.UITransform);
                    this.ui.boardHost.removeAllChildren();
                    let surface = this.ui.boardHost;
                    if (Math.max(options.state.rows, options.state.cols) > BoardView_1.MAX_VISIBLE_CELLS) {
                        surface = UiFactory_1.createUiNode(this.ui.boardHost, 'BoardViewport', boardSize.width, boardSize.height);
                        surface.addComponent(cc_1.Mask);
                    }
                    this.board = new BoardView_1.BoardView(surface, this.assets, this.items, {
                        width: boardSize.width,
                        height: boardSize.height,
                        onSwipe: (direction) => this.actions.onSwipe(direction),
                    });
                    this.board.render(options.state);
                    this.updateHud(options.state, options.moves);
                }
                dispose() {
                    this.disposeBoard();
                }
                disposeBoard() {
                    var _a;
                    (_a = this.board) === null || _a === void 0 ? void 0 : _a.dispose();
                    this.board = null;
                }
                updateHud(state, moves) {
                    this.ui.moves.string = `${moves} 步`;
                    this.ui.sheepLabel.string = `小羊\n${state.sheep.length}`;
                    this.ui.wolfLabel.string = `野狼\n${state.wolves.length}`;
                    this.ui.goalLabel.string = `到家\n${state.escapedSheep}/${state.goal}`;
                    this.setMessage(state.sheep.length + state.escapedSheep < state.goal ? '小羊数量不足，请重试' : '');
                }
                setMessage(text) {
                    this.ui.message.string = text;
                }
                updateUndoButton(enabled) {
                    var _a;
                    const button = this.ui.undoButton.getComponent(cc_1.Button);
                    if (button)
                        button.interactable = enabled;
                    const opacity = (_a = this.ui.undoButton.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : this.ui.undoButton.addComponent(cc_1.UIOpacity);
                    opacity.opacity = enabled ? 255 : 115;
                }
            };
            exports_1("GameScreenLogic", GameScreenLogic);
        }
    };
});
System.register("chunks:///_virtual/GameScreenUI.ts",["cc","./UiBinding.ts"],(function(t){var o,e,i,s,n;return{setters:[function(t){o=t.cclegacy,e=t.Label},function(t){i=t.contentRoot,s=t.requireNode,n=t.requireLabel}],execute:function(){o._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwS","GameScreenUI",void 0);t("GameScreenUI",(function(t){this.root=void 0,this.content=void 0,this.top=void 0,this.bottom=void 0,this.season=void 0,this.homeButton=void 0,this.replayButton=void 0,this.previousButton=void 0,this.nextButton=void 0,this.undoButton=void 0,this.settingButton=void 0,this.levelNumber=void 0,this.levelTitle=void 0,this.moves=void 0,this.message=void 0,this.boardHost=void 0,this.sheepLabel=void 0,this.goalLabel=void 0,this.wolfLabel=void 0,this.root=t,this.content=i(t),this.top=s(this.content,"TopContainer"),this.bottom=s(this.content,"BottomContainer");var o=s(this.top,"TopPanel");this.homeButton=s(o,"HomeButton"),this.replayButton=s(o,"ReplayButton"),this.previousButton=s(o,"PreviousButton"),this.nextButton=s(o,"NextButton"),this.undoButton=s(o,"UndoButton"),this.settingButton=s(o,"SettingButton"),this.season=s(this.top,"SeasonBar"),this.levelNumber=s(this.season,"LevelNumber").getComponent(e),this.levelTitle=s(this.season,"LevelTitle").getComponent(e),this.moves=n(s(this.season,"Moves")),this.message=n(s(this.bottom,"Message")),this.boardHost=s(this.content,"MiddleContainer/BoardHost"),this.sheepLabel=n(s(this.bottom,"SheepStatus")),this.goalLabel=n(s(this.bottom,"GoalStatus")),this.wolfLabel=n(s(this.bottom,"WolfStatus"))}));o._RF.pop()}}}));

System.register("chunks:///_virtual/GameTypes.ts",["cc"],(function(e){var t;return{setters:[function(e){t=e.cclegacy}],execute:function(){t._RF.push({},"d219bAk67JId5sHghh0YZhj","GameTypes",void 0);e("DIRECTION_VECTORS",{up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]});t._RF.pop()}}}));

System.register("chunks:///_virtual/GuideScreenLogic.ts",["./rollupPluginModLoBabelHelpers.js","cc","./UiFactory.ts","./UiBinding.ts","./UiLayerLevel.ts","./UiLogicBase.ts"],(function(e){var i,t,n,s,o,h,u,d,r,l,c;return{setters:[function(e){i=e.inheritsLoose,t=e.createClass},function(e){n=e.cclegacy,s=e.UITransform,o=e.Color,h=e.Node,u=e.Vec3},function(e){d=e.drawPanel},function(e){r=e.requireNode},function(e){l=e.UiLayerLevel},function(e){c=e.UiLogicBase}],execute:function(){n._RF.push({},"b1c2dPk9aZHiaASNFZ4mrxE","GuideScreenLogic",void 0);e("GuideScreenLogic",function(e){function n(i,t,n,s,o,h,u){var d;return(d=e.call(this,l.Guide)||this).guideLineIndex=0,d.activeGuide=null,d.ui=i,d.sounds=t,d.store=n,d.seenGuideLevels=s,d.screenWidth=o,d.screenHeight=h,d.actions=u,d}i(n,e);var c=n.prototype;return c.bind=function(e,i,t,n,u){var r=this,l=u?this.spotFromNode(u,n):this.spotFromCell(e,i,t,n);return!!l&&(this.activeGuide=e,this.guideLineIndex=0,this.sounds.play("guide",.7),this.layoutGuideShade(l.x,l.y,l.width,l.height),this.ui.spotlight.setPosition(l.x,l.y,0),this.ui.spotlight.getComponent(s).setContentSize(l.width,l.height),d(this.ui.spotlight,l.width,l.height,{fill:new o(255,255,255,0),stroke:new o(255,236,150,245),lineWidth:3,radius:9}),this.ui.guideText.string=e.lines[0],this.ui.root.on(h.EventType.TOUCH_END,(function(e){e.propagationStopped=!0,r.advanceGuide()})),!0)},c.close=function(e){e&&this.activeGuide&&(this.seenGuideLevels.add(this.activeGuide.level),this.store.saveSeenGuideLevels(this.seenGuideLevels)),this.activeGuide=null,this.guideLineIndex=0,this.actions.onClosed()},c.spotFromCell=function(e,i,t,n){if("cell"!==e.highlight.type)return null;t.focusCell(e.highlight.row,e.highlight.col,i);var o=t.getCellWorldPosition(e.highlight.row,e.highlight.col);if(!o)return null;var h=n.getComponent(s).convertToNodeSpaceAR(o),u=t.getCellSize()+10;return{x:h.x,y:h.y,width:u,height:u}},c.spotFromNode=function(e,i){if(!e.isValid)return null;var t=e.getComponent(s);if(!t)return null;var n=t.convertToWorldSpaceAR(new u(0,0,0)),o=i.getComponent(s).convertToNodeSpaceAR(n);return{x:o.x,y:o.y,width:t.width+14,height:t.height+14}},c.layoutGuideShade=function(e,i,t,n){var o=this,h=-this.screenWidth/2,u=this.screenWidth/2,d=-this.screenHeight/2,l=this.screenHeight/2,c=e-t/2,a=e+t/2,g=i-n/2,v=i+n/2,p=function(e,i,t,n,h){var u=r(o.ui.content,e);u.setPosition(n,h,0),u.getComponent(s).setContentSize(Math.max(0,i),Math.max(0,t))};p("GuideShadeTop",this.screenWidth,l-v,0,(l+v)/2),p("GuideShadeBottom",this.screenWidth,g-d,0,(g+d)/2),p("GuideShadeLeft",c-h,n,(h+c)/2,i),p("GuideShadeRight",u-a,n,(a+u)/2,i)},c.advanceGuide=function(){if(this.activeGuide){if(this.sounds.play("guide",.55),this.guideLineIndex<this.activeGuide.lines.length-1)return this.guideLineIndex+=1,void(this.ui.guideText.string=this.activeGuide.lines[this.guideLineIndex]);this.seenGuideLevels.add(this.activeGuide.level),this.store.saveSeenGuideLevels(this.seenGuideLevels),this.close(!1)}},t(n,[{key:"active",get:function(){return this.activeGuide}}]),n}(c));n._RF.pop()}}}));

System.register("chunks:///_virtual/GuideScreenUI.ts",["cc","./UiBinding.ts"],(function(t){var e,i,n,o;return{setters:[function(t){e=t.cclegacy,i=t.Label},function(t){n=t.contentRoot,o=t.requireNode}],execute:function(){e._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwU","GuideScreenUI",void 0);t("GuideScreenUI",(function(t){this.root=void 0,this.content=void 0,this.spotlight=void 0,this.guideText=void 0,this.root=t,this.content=n(t),this.spotlight=o(this.content,"MiddleContainer/Spotlight"),this.guideText=o(this.content,"BottomContainer/GuideText").getComponent(i)}));e._RF.pop()}}}));

System.register("chunks:///_virtual/LevelEditorRules.ts",["./rollupPluginModLoBabelHelpers.js","cc","./EntityCatalog.ts"],(function(t){var n,r,e,i,u;return{setters:[function(t){n=t.extends},function(t){r=t.cclegacy},function(t){e=t.SHEEP_IDS,i=t.OBSTACLE_IDS,u=t.BOX_IDS}],execute:function(){t({buildLevel:h,clampEditorSize:f,cloneMap:c,countSheep:m,createEmptyMap:l,exportLevelJson:function(t){return JSON.stringify(n({},t.title?{title:t.title.trim()}:{},{goal:Math.max(1,Math.floor(Number(t.goal)||1)),moveObstacle:0,map:c(t.map)}),null,2)},normalizeLevels:function(t){var n=t&&"object"==typeof t?t:null,r=null==n?void 0:n.levels,e=Array.isArray(r)?r:t;return Array.isArray(e)?e.flatMap((function(t){if(g(t))return[h(t,m(t))];if(!t||"object"!=typeof t)return[];var n=t;if(!g(n.map))return[];var r=n.map[0].length;return n.map.some((function(t){return t.length!==r}))?[]:[h(n.map,Number(n.goal)||m(n.map),Number(n.moveObstacle),"string"==typeof n.title?n.title:"")]})):[]},placeTile:function(t,n,r,e){var i,u,o=c(t);n>=0&&n<o.length&&r>=0&&r<(null!=(i=null==(u=o[0])?void 0:u.length)?i:0)&&(o[n][r]=e);return o},resizeMap:function(t,n,r){for(var e,i=f(n,t.length||6),u=f(r,(null==(e=t[0])?void 0:e.length)||6),o=l(i,u),a=0;a<Math.min(i,t.length);a+=1)for(var c=0;c<Math.min(u,t[a].length);c+=1)o[a][c]=t[a][c];return o}}),r._RF.push({},"9c7fb2oRMdE+bo47Fw/SEdy","LevelEditorRules",void 0);var o=t("MIN_EDITOR_SIZE",1),a=t("MAX_EDITOR_SIZE",20);function l(t,n){void 0===t&&(t=6),void 0===n&&(n=6);var r=f(t,6),e=f(n,6);return Array.from({length:r},(function(){return Array(e).fill(0)}))}function c(t){return t.map((function(t){return[].concat(t)}))}function f(t,n){var r=Number.isFinite(t)?Math.floor(t):n;return Math.min(a,Math.max(o,r))}function m(t){var n=new Set(e);return t.flat().filter((function(t){return n.has(t)})).length}var v=new Map(i.map((function(t,n){return[t,u[n]]})));function p(t){return t>=32&&t<=39?i[(t-30)%i.length]:t}function s(t,n){return 1!==Number(n)?c(t):t.map((function(t){return t.map((function(t){var n;return null!=(n=v.get(t))?n:t}))}))}function h(t,r,e,i){void 0===r&&(r=1),void 0===e&&(e=0),void 0===i&&(i="");var u="string"==typeof i?i.trim():"",o=function(t){return t.map((function(t){return t.map(p)}))}(t.slice(0,a).map((function(t){return t.slice(0,a)})));return n({},u?{title:u}:{},{goal:Math.max(1,Math.floor(Number(r)||1)),moveObstacle:0,map:s(o,e)})}function g(t){return Array.isArray(t)&&t.length>0&&t.length<=a&&t.every((function(t){return Array.isArray(t)&&t.length>0&&t.length<=a&&t.every(Number.isFinite)}))}r._RF.pop()}}}));

System.register("chunks:///_virtual/LoadingTransition.ts",["./rollupPluginModLoBabelHelpers.js","cc"],(function(t){var n,e,i,r,u;return{setters:[function(t){n=t.asyncToGenerator,e=t.regeneratorRuntime},function(t){i=t.cclegacy,r=t.tween,u=t.Vec3}],execute:function(){i._RF.push({},"8d7e2lYvGdNJ7TdjDG1Ktkh","LoadingTransition",void 0);var s=t("LoadingTransition",function(){function t(){}return t.configure=function(t,n,e){void 0===e&&(e=1296),this.cloud=t,this.host=n,this.travelDistance=e,t.active=!1},t.dispose=function(t){t&&this.cloud!==t||(this.cloud=null,this.host=null)},t.run=function(t){var n=this,e=this.queue.then((function(){return n.execute(t)}));return this.queue=e.then((function(){}),(function(){})),e},t.execute=function(){var t=n(e().mark((function t(n){var i,r;return e().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:if(i=this.cloud,r=this.host,null!=i&&i.isValid&&null!=r&&r.isValid){t.next=4;break}return t.abrupt("return",n());case 4:return i.active=!0,i.setSiblingIndex(r.children.length-1),i.setPosition(-this.travelDistance,0,0),t.next=9,this.moveCloud(i,u.ZERO,.25,"cubicOut");case 9:return t.prev=9,t.next=12,n();case 12:return t.abrupt("return",t.sent);case 13:if(t.prev=13,!i.isValid){t.next=18;break}return t.next=17,this.moveCloud(i,new u(this.travelDistance,0,0),.31,"cubicIn");case 17:i.active=!1;case 18:return t.finish(13);case 19:case"end":return t.stop()}}),t,this,[[9,,13,19]])})));return function(n){return t.apply(this,arguments)}}(),t.moveCloud=function(t,n,e,i){return new Promise((function(u){r(t).to(e,{position:n},{easing:i}).call((function(){return u()})).start()}))},t}());s.cloud=null,s.host=null,s.travelDistance=1296,s.queue=Promise.resolve(),i._RF.pop()}}}));

System.register("chunks:///_virtual/main",["./GameDataRepository.ts","./EntityCatalog.ts","./GameRules.ts","./GameTypes.ts","./LevelEditorRules.ts","./ViewportRules.ts","./AssetCatalog.ts","./BoardView.ts","./SlideMinimapView.ts","./SolarTermWeatherSystem.ts","./ProgressStore.ts","./GameApp.ts","./LoadingTransition.ts","./SoundManager.ts","./UiFactory.ts","./UiLayerManager.ts","./ViewManager.ts","./UIButton.ts","./UiBinding.ts","./UiLayerLevel.ts","./UiLogicBase.ts","./BoardItemFactory.ts","./BoardItemLogic.ts","./BoardItemUI.ts","./ResultModalLogic.ts","./ResultModalUI.ts","./EditorScreenLogic.ts","./EditorScreenUI.ts","./GameScreenLogic.ts","./GameScreenUI.ts","./GuideScreenLogic.ts","./GuideScreenUI.ts","./MainScreenLogic.ts","./MainScreenUI.ts"],(function(){return{setters:[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],execute:function(){}}}));

System.register("chunks:///_virtual/MainScreenLogic.ts",["./rollupPluginModLoBabelHelpers.js","cc","./UiFactory.ts","./UiLayerLevel.ts","./UiLogicBase.ts"],(function(t){var i,n,o,e,r;return{setters:[function(t){i=t.inheritsLoose},function(t){n=t.cclegacy},function(t){o=t.bindButton},function(t){e=t.UiLayerLevel},function(t){r=t.UiLogicBase}],execute:function(){n._RF.push({},"b1c2dPk9aZHiaASNFZ4mrxB","MainScreenLogic",void 0);t("MainScreenLogic",function(t){function n(i,n){var o;return(o=t.call(this,e.View)||this).ui=i,o.actions=n,o}return i(n,t),n.prototype.bind=function(t,i,n){var e=this;this.ui.progress.string="已通关  "+t+" / "+i,this.ui.startLabel.string=0===t?"开始护送":t===i?"重温终章":"继续第 "+(t+1)+" 关",n.bindToggle(this.ui.soundButton),o(this.ui.startButton,(function(){return e.actions.onStart()})),o(this.ui.editorButton,(function(){return e.actions.onOpenEditor()}))},n}(r));n._RF.pop()}}}));

System.register("chunks:///_virtual/MainScreenUI.ts",["cc","./UiBinding.ts"],(function(t){var o,n,i,e;return{setters:[function(t){o=t.cclegacy},function(t){n=t.contentRoot,i=t.requireNode,e=t.requireLabel}],execute:function(){o._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwR","MainScreenUI",void 0);t("MainScreenUI",(function(t){this.root=void 0,this.content=void 0,this.startButton=void 0,this.editorButton=void 0,this.progress=void 0,this.startLabel=void 0,this.soundButton=void 0,this.root=t,this.content=n(t),this.startButton=i(this.content,"BottomContainer/StartButton"),this.editorButton=i(this.content,"BottomContainer/EditorButton"),this.progress=e(i(this.content,"BottomContainer/Progress")),this.startLabel=e(this.startButton),this.soundButton=i(this.content,"TopContainer/SoundButton")}));o._RF.pop()}}}));

System.register("chunks:///_virtual/ProgressStore.ts",["cc","./LevelEditorRules.ts"],(function(e){var t,r,o;return{setters:[function(e){t=e.cclegacy,r=e.sys},function(e){o=e.normalizeLevels}],execute:function(){t._RF.push({},"a61e1VwQhlHurqBJkvDJLpZ","ProgressStore",void 0);var s="slideweb-max-unlocked-level",n="crywolf-max-completed-levels",a="slideweb-guide-seen-levels",l="crywolf-custom-level";e("ProgressStore",function(){function e(e){void 0===e&&(e=r.localStorage),this.storage=e}var t=e.prototype;return t.loadMaxUnlockedLevel=function(){try{var e=Number(this.storage.getItem(s));return Number.isFinite(e)&&e>=0?Math.floor(e):0}catch(e){return 0}},t.saveMaxUnlockedLevel=function(e){try{this.storage.setItem(s,String(Math.max(0,Math.floor(e))))}catch(e){}},t.loadMaxCompletedLevels=function(){try{var e=this.storage.getItem(n);if(null!==e){var t=Number(e);return Number.isFinite(t)&&t>=0?Math.floor(t):0}return this.loadMaxUnlockedLevel()}catch(e){return 0}},t.saveMaxCompletedLevels=function(e){try{this.storage.setItem(n,String(Math.max(0,Math.floor(e))))}catch(e){}},t.loadSeenGuideLevels=function(){try{var e,t=JSON.parse(null!=(e=this.storage.getItem(a))?e:"[]");return Array.isArray(t)?new Set(t.map(Number).filter(Number.isFinite).map(Math.floor)):new Set}catch(e){return new Set}},t.saveSeenGuideLevels=function(e){try{this.storage.setItem(a,JSON.stringify([].concat(e)))}catch(e){}},t.saveCustomLevel=function(e){try{this.storage.setItem(l,JSON.stringify(e))}catch(e){}},t.loadCustomLevel=function(){try{var e,t=this.storage.getItem(l);return t&&null!=(e=o([JSON.parse(t)])[0])?e:null}catch(e){return null}},e}());t._RF.pop()}}}));

System.register("chunks:///_virtual/ResultModalLogic.ts",["./rollupPluginModLoBabelHelpers.js","cc","./UiFactory.ts","./UiLayerLevel.ts","./UiLogicBase.ts"],(function(t){var i,n,e,o,u,s,c,SpriteFrame,Size,Rect;function playResult(sprite, result) {
    const texture = sprite.spriteFrame.texture;
    const width = texture.width / 6;
    const height = texture.height / (result === 'win' ? 5 : 10);
    const firstRow = result === 'trap' ? 5 : 0;
    const frames = Array.from({ length: 30 }, (_, index) => {
        const frame = new SpriteFrame();
        frame.texture = texture;
        frame.packable = false;
        frame.originalSize = new Size(width, height);
        frame.rect = new Rect(index % 6 * width, (firstRow + Math.floor(index / 6)) * height, width, height);
        return frame;
    });
    let elapsed = 0;
    sprite.spriteFrame = frames[0];
    sprite.schedule((dt) => {
        elapsed = (elapsed + dt) % 1.5;
        sprite.spriteFrame = frames[Math.floor(elapsed * 20)];
    });
    sprite.node.once('node-destroyed', () => frames.forEach(frame => frame.destroy()));
}
return{setters:[function(t){i=t.inheritsLoose},function(t){n=t.cclegacy,e=t.tween,o=t.Vec3,SpriteFrame=t.SpriteFrame,Size=t.Size,Rect=t.Rect},function(t){u=t.bindButton},function(t){s=t.UiLayerLevel},function(t){c=t.UiLogicBase}],execute:function(){n._RF.push({},"b1c2dPk9aZHiaASNFZ4mrxF","ResultModalLogic",void 0);t("ResultModalLogic",function(t){function n(i,n){var e;return(e=t.call(this,s.Pop)||this).ui=i,e.actions=n,e}return i(n,t),n.prototype.bind=function(i,result){var s=this;this.ui.title.node.active=!1,playResult(this.ui.hero,result),this.ui.panel.setScale(.85,.85,1),e(this.ui.panel).to(.23,{scale:o.ONE},{easing:"backOut"}).start(),this.ui.nextButton.active=i,u(this.ui.homeButton,(function(){return s.actions.onHome()})),u(this.ui.replayButton,(function(){return s.actions.onReplay()})),i&&u(this.ui.nextButton,(function(){return s.actions.onNext()}))},n}(c));n._RF.pop()}}}));

System.register("chunks:///_virtual/ResultModalUI.ts",["cc","./UiBinding.ts"],(function(t){var o,e,i,n,s;return{setters:[function(t){o=t.cclegacy,e=t.Sprite,i=t.Label},function(t){n=t.contentRoot,s=t.requireNode}],execute:function(){o._RF.push({},"b1c2dPk9aZHiaASNFZ4mrwh","ResultModalUI",void 0);t("ResultModalUI",(function(t){this.root=void 0,this.content=void 0,this.panel=void 0,this.hero=void 0,this.title=void 0,this.homeButton=void 0,this.replayButton=void 0,this.nextButton=void 0,this.root=t,this.content=n(t),this.panel=s(this.content,"ModalPanel"),this.hero=s(this.panel,"ModalHero").getComponent(e),this.title=s(this.panel,"ModalTitle").getComponent(i);var o=s(this.panel,"ModalLayout");this.homeButton=s(o,"ModalHome"),this.replayButton=s(o,"ModalReplay"),this.nextButton=s(o,"ModalNext")}));o._RF.pop()}}}));

System.register("chunks:///_virtual/SlideMinimapView.ts",["./rollupPluginModLoBabelHelpers.js","cc","./UiFactory.ts","./ViewportRules.ts"],(function(t){var o,e,n,i,r,s,a,c,h,l;return{setters:[function(t){o=t.createClass},function(t){e=t.cclegacy,n=t.Color,i=t.UITransform,r=t.Node,s=t.Graphics,a=t.Vec3},function(t){c=t.createUiNode},function(t){h=t.VIEWPORT_SIZE,l=t.clampViewport}],execute:function(){e._RF.push({},"15fba1TpnFC1KIN59yVqWJa","SlideMinimapView",void 0);var p={sheep:new n(255,255,255,255),wolf:new n(150,150,150,255),trap:new n(224,57,50,255),obstacle:new n(125,82,42,255),box:new n(190,128,58,255),village:new n(255,222,78,255)};t("SlideMinimapView",function(){function t(t,o,e,n){this.graphics=void 0,this.node=t,this.state=o,this.origin=e,this.onViewportChange=n,this.graphics=t.addComponent(s),this.bindInput(),this.draw()}var e=t.prototype;return e.update=function(t,o){this.state=t,this.origin=o,this.draw()},t.create=function(o,e,n,r){var s=104;return new t(c(o,"SlideMinimap",s,s,o.getComponent(i).width/2-52-10,o.getComponent(i).height/2-52-10),e,n,r)},e.draw=function(){var t=this,o=this.node.getComponent(i).width,e=this.node.getComponent(i).height,r=o-12,s=e-12,a=r/this.state.cols,c=s/this.state.rows,l=-o/2+6,u=-e/2+6,w=this.graphics;w.clear(),w.fillColor=new n(42,65,38,235),w.roundRect(-o/2,-e/2,o,e,6),w.fill(),w.fillColor=new n(112,157,79,255),w.rect(l,u,r,s),w.fill();var f=function(o,e,n,i){void 0===i&&(i=1),w.fillColor=n;var r=Math.max(2,Math.min(5,Math.min(a,c)*i));w.rect(l+e*a,u+(t.state.rows-o-1)*c,r,r),w.fill()};this.state.obstacles.forEach((function(t){return f(t.row,t.col,p.obstacle,1.4)})),this.state.boxes.forEach((function(t){return f(t.row,t.col,p.box,1.4)})),this.state.traps.forEach((function(t){return f(t.row,t.col,p.trap,1.4)})),this.state.villages.forEach((function(t){return f(t.row,t.col,p.village,1.4)})),this.state.wolves.forEach((function(t){return f(t.row,t.col,p.wolf,1.5)})),this.state.sheep.forEach((function(t){return f(t.row,t.col,p.sheep,1.7)}));var d=Math.min(h,this.state.cols),g=Math.min(h,this.state.rows);w.lineWidth=2,w.strokeColor=new n(255,244,156,255),w.rect(l+this.origin.col*a,u+(this.state.rows-this.origin.row-g)*c,d*a,g*c),w.stroke()},e.bindInput=function(){var t=this,o=function(o){o.propagationStopped=!0;var e=t.node.getComponent(i).convertToNodeSpaceAR(new a(o.getUILocation().x,o.getUILocation().y)),n=t.node.getComponent(i).width-12,r=t.node.getComponent(i).height-12,s=Math.floor((e.x+n/2)/n*t.state.cols-h/2),c=(e.y+r/2)/r*t.state.rows,p=Math.floor(t.state.rows-c-h/2);t.origin=l({row:p,col:s},t.state.rows,t.state.cols),t.draw(),t.onViewportChange(t.origin)};this.node.on(r.EventType.TOUCH_START,o),this.node.on(r.EventType.TOUCH_MOVE,o),this.node.on(r.EventType.TOUCH_END,(function(t){t.propagationStopped=!0}))},o(t,[{key:"root",get:function(){return this.node}}]),t}());e._RF.pop()}}}));

System.register("chunks:///_virtual/SolarTermWeatherSystem.ts", ["cc"], function (exports_1, context_1) {
    "use strict";
    var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
        var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
        if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
        else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
        return c > 3 && r && Object.defineProperty(target, key, r), r;
    };
    var cc_1, ccclass, property, DESIGN_WIDTH, DESIGN_HEIGHT, CLOUD_FRAME_PATH, FOLIAGE, SPRING_TINT, SUMMER_TINT, AUTUMN_TINT, WINTER_TINT, TERM_CONFIGS, SolarTermWeatherSystem;
    var __moduleName = context_1 && context_1.id;
    function colorVegetation(texture, season) {
        var _a;
        const image = (_a = texture.image) === null || _a === void 0 ? void 0 : _a.data;
        if (typeof HTMLImageElement === 'undefined' || !(image instanceof HTMLImageElement))
            return false;
        const canvas = document.createElement('canvas');
        canvas.width = texture.width;
        canvas.height = texture.height;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return false;
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = pixels.data;
        const palette = FOLIAGE[season];
        for (let i = 0; i < data.length; i += 4) {
            const green = data[i + 1];
            const chroma = Math.min(green - data[i], green - data[i + 2]);
            if (chroma <= 0 || !data[i + 3])
                continue;
            const weight = Math.min(1, chroma / 18);
            const tone = Math.max(0, Math.min(2, (green - 80) / 80));
            const low = tone < 1 ? 0 : 1;
            for (let channel = 0; channel < 3; channel++) {
                const start = palette[low][channel];
                const color = start + (palette[low + 1][channel] - start) * (tone - low);
                data[i + channel] += (color - data[i + channel]) * weight;
            }
        }
        ctx.putImageData(pixels, 0, 0);
        texture.uploadData(canvas);
        return true;
    }
    return {
        setters: [
            function (cc_1_1) {
                cc_1 = cc_1_1;
            }
        ],
        execute: function () { cc_1.cclegacy._RF.push({},"f5be6GOAQ1MjaAyDf5kBHTG","SolarTermWeatherSystem",undefined);
            ccclass = cc_1._decorator.ccclass, property = cc_1._decorator.property;
            DESIGN_WIDTH = 1080;
            DESIGN_HEIGHT = 1920;
            CLOUD_FRAME_PATH = 'art/cloud-panel/spriteFrame';
            FOLIAGE = {
                spring: [[45, 100, 71], [108, 185, 76], [226, 248, 151]],
                summer: [[19, 74, 65], [38, 155, 91], [166, 230, 114]],
                autumn: [[111, 48, 42], [224, 103, 37], [255, 228, 126]],
                winter: [[48, 85, 113], [134, 190, 218], [252, 254, 255]],
            };
            SPRING_TINT = new cc_1.Color(136, 216, 100, 52);
            SUMMER_TINT = new cc_1.Color(66, 176, 68, 50);
            AUTUMN_TINT = new cc_1.Color(222, 178, 62, 58);
            WINTER_TINT = new cc_1.Color(218, 238, 250, 82);
            TERM_CONFIGS = [
                { term: 1, key: 'lichun', season: 'spring', weather: 'cloudy', tint: SPRING_TINT, haze: new cc_1.Color(190, 238, 168, 34), particleColor: new cc_1.Color(255, 232, 188, 150), cloudOpacity: 135, particleCount: 18, wind: 10, speed: 18 },
                { term: 2, key: 'yushui', season: 'spring', weather: 'rain', tint: new cc_1.Color(116, 196, 112, 56), haze: new cc_1.Color(162, 216, 188, 62), particleColor: new cc_1.Color(116, 184, 210, 140), cloudOpacity: 185, particleCount: 34, wind: 8, speed: 210 },
                { term: 3, key: 'jingzhe', season: 'spring', weather: 'storm', tint: new cc_1.Color(88, 156, 108, 72), haze: new cc_1.Color(74, 112, 108, 84), particleColor: new cc_1.Color(105, 174, 210, 170), cloudOpacity: 215, particleCount: 48, wind: 28, speed: 270 },
                { term: 4, key: 'chunfen', season: 'spring', weather: 'sunny', tint: new cc_1.Color(150, 224, 94, 44), haze: new cc_1.Color(255, 238, 158, 32), particleColor: new cc_1.Color(255, 218, 160, 130), cloudOpacity: 80, particleCount: 16, wind: 14, speed: 24 },
                { term: 5, key: 'qingming', season: 'spring', weather: 'mist', tint: new cc_1.Color(142, 204, 128, 56), haze: new cc_1.Color(210, 232, 204, 92), particleColor: new cc_1.Color(224, 238, 224, 112), cloudOpacity: 165, particleCount: 24, wind: 7, speed: 30 },
                { term: 6, key: 'guyu', season: 'spring', weather: 'rain', tint: new cc_1.Color(120, 206, 104, 58), haze: new cc_1.Color(166, 222, 174, 66), particleColor: new cc_1.Color(106, 186, 214, 148), cloudOpacity: 190, particleCount: 40, wind: 12, speed: 225 },
                { term: 7, key: 'lixia', season: 'summer', weather: 'sunny', tint: SUMMER_TINT, haze: new cc_1.Color(255, 230, 120, 34), particleColor: new cc_1.Color(255, 206, 84, 136), cloudOpacity: 70, particleCount: 12, wind: 10, speed: 18 },
                { term: 8, key: 'xiaoman', season: 'summer', weather: 'cloudy', tint: new cc_1.Color(74, 180, 72, 54), haze: new cc_1.Color(188, 226, 154, 46), particleColor: new cc_1.Color(255, 220, 98, 140), cloudOpacity: 145, particleCount: 18, wind: 12, speed: 22 },
                { term: 9, key: 'mangzhong', season: 'summer', weather: 'rain', tint: new cc_1.Color(64, 178, 72, 60), haze: new cc_1.Color(132, 208, 162, 68), particleColor: new cc_1.Color(90, 174, 212, 150), cloudOpacity: 200, particleCount: 42, wind: 15, speed: 235 },
                { term: 10, key: 'xiazhi', season: 'summer', weather: 'sunny', tint: new cc_1.Color(70, 184, 52, 46), haze: new cc_1.Color(255, 218, 92, 48), particleColor: new cc_1.Color(255, 214, 92, 156), cloudOpacity: 62, particleCount: 14, wind: 8, speed: 20 },
                { term: 11, key: 'xiaoshu', season: 'summer', weather: 'mist', tint: new cc_1.Color(88, 176, 54, 52), haze: new cc_1.Color(246, 218, 112, 74), particleColor: new cc_1.Color(255, 228, 142, 118), cloudOpacity: 95, particleCount: 18, wind: 6, speed: 26 },
                { term: 12, key: 'dashu', season: 'summer', weather: 'storm', tint: new cc_1.Color(62, 148, 72, 76), haze: new cc_1.Color(70, 104, 104, 84), particleColor: new cc_1.Color(88, 164, 214, 180), cloudOpacity: 225, particleCount: 54, wind: 34, speed: 300 },
                { term: 13, key: 'liqiu', season: 'autumn', weather: 'leaf', tint: AUTUMN_TINT, haze: new cc_1.Color(244, 206, 104, 42), particleColor: new cc_1.Color(238, 154, 42, 184), cloudOpacity: 90, particleCount: 26, wind: 26, speed: 42 },
                { term: 14, key: 'chushu', season: 'autumn', weather: 'sunny', tint: new cc_1.Color(226, 184, 70, 52), haze: new cc_1.Color(255, 224, 128, 44), particleColor: new cc_1.Color(242, 170, 52, 158), cloudOpacity: 75, particleCount: 16, wind: 18, speed: 28 },
                { term: 15, key: 'bailu', season: 'autumn', weather: 'mist', tint: new cc_1.Color(214, 180, 92, 58), haze: new cc_1.Color(232, 226, 196, 96), particleColor: new cc_1.Color(238, 234, 210, 120), cloudOpacity: 145, particleCount: 28, wind: 8, speed: 26 },
                { term: 16, key: 'qiufen', season: 'autumn', weather: 'leaf', tint: new cc_1.Color(224, 174, 66, 62), haze: new cc_1.Color(244, 202, 104, 46), particleColor: new cc_1.Color(226, 132, 34, 190), cloudOpacity: 110, particleCount: 34, wind: 30, speed: 48 },
                { term: 17, key: 'hanlu', season: 'autumn', weather: 'mist', tint: new cc_1.Color(198, 164, 96, 70), haze: new cc_1.Color(210, 218, 202, 110), particleColor: new cc_1.Color(232, 234, 216, 128), cloudOpacity: 170, particleCount: 30, wind: 10, speed: 28 },
                { term: 18, key: 'shuangjiang', season: 'autumn', weather: 'frost', tint: new cc_1.Color(196, 178, 128, 74), haze: new cc_1.Color(226, 232, 218, 112), particleColor: new cc_1.Color(236, 248, 248, 150), cloudOpacity: 150, particleCount: 24, wind: 8, speed: 24 },
                { term: 19, key: 'lidong', season: 'winter', weather: 'frost', tint: WINTER_TINT, haze: new cc_1.Color(222, 238, 248, 112), particleColor: new cc_1.Color(240, 250, 255, 155), cloudOpacity: 150, particleCount: 24, wind: 12, speed: 28 },
                { term: 20, key: 'xiaoxue', season: 'winter', weather: 'snow', tint: new cc_1.Color(220, 238, 250, 92), haze: new cc_1.Color(228, 242, 250, 120), particleColor: new cc_1.Color(250, 255, 255, 190), cloudOpacity: 175, particleCount: 36, wind: 14, speed: 46 },
                { term: 21, key: 'daxue', season: 'winter', weather: 'heavySnow', tint: new cc_1.Color(230, 244, 255, 108), haze: new cc_1.Color(236, 246, 255, 132), particleColor: new cc_1.Color(255, 255, 255, 218), cloudOpacity: 205, particleCount: 58, wind: 22, speed: 58 },
                { term: 22, key: 'dongzhi', season: 'winter', weather: 'snow', tint: new cc_1.Color(212, 232, 250, 90), haze: new cc_1.Color(224, 238, 250, 112), particleColor: new cc_1.Color(250, 255, 255, 190), cloudOpacity: 135, particleCount: 30, wind: 10, speed: 40 },
                { term: 23, key: 'xiaohan', season: 'winter', weather: 'mist', tint: new cc_1.Color(202, 226, 246, 96), haze: new cc_1.Color(216, 234, 248, 132), particleColor: new cc_1.Color(242, 250, 255, 144), cloudOpacity: 180, particleCount: 34, wind: 12, speed: 30 },
                { term: 24, key: 'dahan', season: 'winter', weather: 'heavySnow', tint: new cc_1.Color(226, 242, 255, 116), haze: new cc_1.Color(236, 246, 255, 146), particleColor: new cc_1.Color(255, 255, 255, 228), cloudOpacity: 220, particleCount: 64, wind: 24, speed: 64 },
            ];
            SolarTermWeatherSystem = class SolarTermWeatherSystem extends cc_1.Component {
                constructor() {
                    super(...arguments);
                    this.defaultSolarTerm = 1;
                    this.cycleTermsInPreview = false;
                    this.tintLayer = null;
                    this.hazeLayer = null;
                    this.cloudLayer = null;
                    this.particleLayer = null;
                    this.lightningLayer = null;
                    this.cloudFrame = null;
                    this.cloudOrigins = [];
                    this.particles = [];
                    this.activeConfig = TERM_CONFIGS[0];
                    this.previewTerm = 0;
                    this.elapsed = 0;
                    this.painted = new WeakMap();
                }
                start() {
                    this.ensureRootSize();
                    this.ensureLayers();
                    this.loadCloudFrame();
                    this.applySolarTerm(this.defaultSolarTerm);
                }
                update(deltaTime) {
                    this.elapsed += deltaTime;
                    if (this.cycleTermsInPreview) {
                        const term = Math.floor(this.elapsed / 4) % TERM_CONFIGS.length + 1;
                        if (term !== this.previewTerm) {
                            this.previewTerm = term;
                            this.applySolarTerm(term);
                        }
                    }
                    this.animateClouds();
                    this.animateParticles(deltaTime);
                    this.animateLightning();
                }
                applySolarTerm(term) {
                    const normalized = this.normalizeTerm(term);
                    this.activeConfig = TERM_CONFIGS[normalized - 1];
                    this.ensureRootSize();
                    this.ensureLayers();
                    this.applyLandscape();
                    this.drawTint();
                    this.buildClouds();
                    this.buildParticles();
                }
                applyLevel(levelNumber) {
                    this.applySolarTerm(((Math.max(1, Math.floor(levelNumber)) - 1) % TERM_CONFIGS.length) + 1);
                }
                normalizeTerm(term) {
                    if (!Number.isFinite(term))
                        return 1;
                    return Math.min(24, Math.max(1, Math.floor(term)));
                }
                ensureRootSize() {
                    var _a;
                    this.node.layer = cc_1.Layers.Enum.UI_2D;
                    const transform = (_a = this.node.getComponent(cc_1.UITransform)) !== null && _a !== void 0 ? _a : this.node.addComponent(cc_1.UITransform);
                    if (transform.width <= 0 || transform.height <= 0) {
                        transform.setContentSize(DESIGN_WIDTH, DESIGN_HEIGHT);
                    }
                }
                applyLandscape() {
                    var _a, _b, _c;
                    const season = this.activeConfig.season;
                    const paint = (frame) => {
                        if (!frame)
                            return;
                        frame.packable = false;
                        const texture = frame.texture;
                        if (!(texture instanceof cc_1.Texture2D) || this.painted.get(texture) === season)
                            return;
                        if (colorVegetation(texture, season))
                            this.painted.set(texture, season);
                    };
                    paint((_c = (_b = (_a = this.node.parent) === null || _a === void 0 ? void 0 : _a.getChildByName('Background')) === null || _b === void 0 ? void 0 : _b.getComponent(cc_1.Sprite)) === null || _c === void 0 ? void 0 : _c.spriteFrame);
                    paint(cc_1.resources.get('art/obstacle-2/spriteFrame', cc_1.SpriteFrame));
                    for (let i = 1; i <= 12; i++)
                        paint(cc_1.resources.get(`art/grass-tile-${i}/spriteFrame`, cc_1.SpriteFrame));
                }
                ensureLayers() {
                    this.tintLayer = this.ensureLayer('SeasonTint');
                    this.hazeLayer = this.ensureLayer('WeatherHaze');
                    this.cloudLayer = this.ensureLayer('WeatherClouds');
                    const canvas = this.node.parent;
                    this.particleLayer = this.ensureLayer('WeatherParticles', canvas);
                    this.particleLayer.setScale(this.node.scale);
                    this.particleLayer.setSiblingIndex(canvas.children.length - 1);
                    this.lightningLayer = this.ensureLayer('WeatherLightning');
                }
                ensureLayer(name, parent = this.node) {
                    var _a;
                    let node = parent.getChildByName(name);
                    if (!(node === null || node === void 0 ? void 0 : node.isValid)) {
                        node = new cc_1.Node(name);
                        node.layer = cc_1.Layers.Enum.UI_2D;
                        parent.addChild(node);
                    }
                    const rootTransform = this.node.getComponent(cc_1.UITransform);
                    const transform = (_a = node.getComponent(cc_1.UITransform)) !== null && _a !== void 0 ? _a : node.addComponent(cc_1.UITransform);
                    transform.setContentSize(rootTransform.width, rootTransform.height);
                    node.setPosition(0, 0, 0);
                    return node;
                }
                loadCloudFrame() {
                    cc_1.resources.load(CLOUD_FRAME_PATH, cc_1.SpriteFrame, (error, frame) => {
                        if (error || !frame) {
                            console.warn('[SolarTermWeatherSystem] cloud frame missing', error);
                            return;
                        }
                        this.cloudFrame = frame;
                        this.buildClouds();
                    });
                }
                drawTint() {
                    var _a, _b;
                    const rootTransform = this.node.getComponent(cc_1.UITransform);
                    const tint = this.activeConfig.tint.clone();
                    const haze = this.activeConfig.haze.clone();
                    tint.a = Math.round(tint.a * 0.5);
                    haze.a = Math.round(haze.a * 0.55);
                    this.drawFullRect(this.tintLayer, rootTransform.width, rootTransform.height, tint);
                    this.drawFullRect(this.hazeLayer, rootTransform.width, rootTransform.height, haze);
                    const hazeOpacity = (_a = this.hazeLayer.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : this.hazeLayer.addComponent(cc_1.UIOpacity);
                    hazeOpacity.opacity = this.activeConfig.weather === 'sunny' ? 150 : 220;
                    this.lightningLayer.active = this.activeConfig.weather === 'storm';
                    if (this.activeConfig.weather === 'storm') {
                        const flash = this.ensureLayer('WeatherLightning');
                        this.drawFullRect(flash, rootTransform.width, rootTransform.height, new cc_1.Color(230, 246, 255, 255));
                        const opacity = (_b = flash.getComponent(cc_1.UIOpacity)) !== null && _b !== void 0 ? _b : flash.addComponent(cc_1.UIOpacity);
                        opacity.opacity = 0;
                        this.lightningLayer = flash;
                    }
                }
                drawFullRect(node, width, height, color) {
                    var _a;
                    const graphics = (_a = node.getComponent(cc_1.Graphics)) !== null && _a !== void 0 ? _a : node.addComponent(cc_1.Graphics);
                    graphics.clear();
                    graphics.fillColor = color;
                    graphics.rect(-width / 2, -height / 2, width, height);
                    graphics.fill();
                }
                buildClouds() {
                    var _a;
                    if (!this.cloudLayer || !this.cloudFrame)
                        return;
                    this.cloudLayer.destroyAllChildren();
                    this.cloudOrigins.length = 0;
                    const config = this.activeConfig;
                    if (config.weather === 'sunny' && config.cloudOpacity < 80)
                        return;
                    const rootTransform = this.node.getComponent(cc_1.UITransform);
                    const cloudCount = config.weather === 'storm' || config.weather === 'heavySnow' ? 5 : 3;
                    for (let index = 0; index < cloudCount; index += 1) {
                        const width = index % 2 === 0 ? 330 : 260;
                        const height = width * 0.34;
                        const cloud = this.createCloud(width, height);
                        const x = -rootTransform.width * 0.43 + index * rootTransform.width * 0.32;
                        const y = rootTransform.height * (0.24 - (index % 3) * 0.13);
                        cloud.setPosition(x, y, 0);
                        this.cloudOrigins.push(new cc_1.Vec3(x, y, 0));
                        const opacity = (_a = cloud.getComponent(cc_1.UIOpacity)) !== null && _a !== void 0 ? _a : cloud.addComponent(cc_1.UIOpacity);
                        opacity.opacity = Math.max(0, Math.round((config.cloudOpacity - index * 12) * 0.24));
                        cloud.setScale(index % 2 === 0 ? 1 : 0.86, index % 2 === 0 ? 1 : 0.86, 1);
                    }
                }
                createCloud(width, height) {
                    const node = new cc_1.Node('WeatherCloud');
                    node.layer = cc_1.Layers.Enum.UI_2D;
                    this.cloudLayer.addChild(node);
                    node.addComponent(cc_1.UITransform).setContentSize(width, height);
                    const sprite = node.addComponent(cc_1.Sprite);
                    sprite.sizeMode = cc_1.Sprite.SizeMode.CUSTOM;
                    sprite.spriteFrame = this.cloudFrame;
                    sprite.color = this.cloudColorForSeason(this.activeConfig.season);
                    return node;
                }
                cloudColorForSeason(season) {
                    if (season === 'autumn')
                        return new cc_1.Color(255, 246, 218, 255);
                    if (season === 'winter')
                        return new cc_1.Color(238, 248, 255, 255);
                    if (season === 'summer')
                        return new cc_1.Color(232, 244, 230, 255);
                    return new cc_1.Color(246, 255, 238, 255);
                }
                buildParticles() {
                    if (!this.particleLayer)
                        return;
                    this.particleLayer.destroyAllChildren();
                    this.particles = [];
                    const config = this.activeConfig;
                    if (config.particleCount <= 0)
                        return;
                    const rootTransform = this.node.getComponent(cc_1.UITransform);
                    for (let index = 0; index < config.particleCount; index += 1) {
                        const particleNode = new cc_1.Node(`WeatherParticle-${index}`);
                        particleNode.layer = cc_1.Layers.Enum.UI_2D;
                        this.particleLayer.addChild(particleNode);
                        particleNode.addComponent(cc_1.UITransform).setContentSize(24, 24);
                        const graphics = particleNode.addComponent(cc_1.Graphics);
                        const seed = this.seed(index, config.term);
                        const particle = {
                            node: particleNode,
                            graphics,
                            x: this.lerp(-rootTransform.width / 2, rootTransform.width / 2, seed),
                            y: this.lerp(-rootTransform.height / 2, rootTransform.height / 2, this.seed(index + 37, config.term)),
                            size: this.lerp(4, 13, this.seed(index + 71, config.term)),
                            speed: config.speed * this.lerp(0.72, 1.28, this.seed(index + 101, config.term)),
                            drift: config.wind * this.lerp(0.55, 1.35, this.seed(index + 131, config.term)),
                            alpha: this.lerp(0.62, 1, this.seed(index + 151, config.term)),
                            variant: index % 4,
                        };
                        this.drawParticle(particle);
                        this.particles.push(particle);
                    }
                }
                animateClouds() {
                    if (!this.cloudLayer)
                        return;
                    const rootTransform = this.node.getComponent(cc_1.UITransform);
                    this.cloudLayer.children.forEach((cloud, index) => {
                        var _a;
                        const origin = (_a = this.cloudOrigins[index]) !== null && _a !== void 0 ? _a : cloud.position;
                        const wave = Math.sin(this.elapsed * (0.34 + index * 0.05) + index * 1.7);
                        const drift = Math.sin(this.elapsed * 0.08 + index) * rootTransform.width * 0.05;
                        cloud.setPosition(origin.x + drift, origin.y + wave * 8, 0);
                    });
                }
                animateParticles(deltaTime) {
                    if (this.particles.length === 0)
                        return;
                    const rootTransform = this.node.getComponent(cc_1.UITransform);
                    const halfWidth = rootTransform.width / 2;
                    const halfHeight = rootTransform.height / 2;
                    const config = this.activeConfig;
                    const falling = this.isFallingWeather(config.weather);
                    for (const particle of this.particles) {
                        if (falling) {
                            particle.y -= particle.speed * deltaTime;
                            particle.x += particle.drift * deltaTime;
                        }
                        else {
                            particle.x += particle.drift * deltaTime;
                            particle.y += Math.sin(this.elapsed * 1.6 + particle.variant) * deltaTime * particle.speed * 0.25;
                        }
                        if (particle.y < -halfHeight - 36)
                            particle.y = halfHeight + 36;
                        if (particle.y > halfHeight + 36)
                            particle.y = -halfHeight - 36;
                        if (particle.x > halfWidth + 42)
                            particle.x = -halfWidth - 42;
                        if (particle.x < -halfWidth - 42)
                            particle.x = halfWidth + 42;
                        particle.node.setPosition(particle.x, particle.y, 0);
                        if (config.weather === 'leaf') {
                            particle.node.eulerAngles = new cc_1.Vec3(0, 0, Math.sin(this.elapsed * 2 + particle.variant) * 18);
                        }
                    }
                }
                animateLightning() {
                    if (this.activeConfig.weather !== 'storm' || !this.lightningLayer)
                        return;
                    const opacity = this.lightningLayer.getComponent(cc_1.UIOpacity);
                    if (!opacity || opacity.opacity > 0)
                        return;
                    const phase = (this.elapsed + this.activeConfig.term * 0.37) % 5.8;
                    if (phase < 0.025) {
                        opacity.opacity = 0;
                        cc_1.tween(opacity)
                            .to(0.035, { opacity: 150 })
                            .to(0.09, { opacity: 0 })
                            .start();
                    }
                }
                drawParticle(particle) {
                    const config = this.activeConfig;
                    const g = particle.graphics;
                    const color = config.particleColor.clone();
                    color.a = Math.floor(color.a * particle.alpha);
                    g.clear();
                    g.fillColor = color;
                    g.strokeColor = color;
                    g.lineWidth = Math.max(1, particle.size * 0.16);
                    if (config.weather === 'rain' || config.weather === 'storm') {
                        g.moveTo(-particle.size * 0.25, particle.size * 1.3);
                        g.lineTo(particle.size * 0.14, -particle.size * 1.2);
                        g.stroke();
                        return;
                    }
                    if (config.weather === 'snow' || config.weather === 'heavySnow' || config.weather === 'frost') {
                        if (particle.variant === 0 && config.weather !== 'frost') {
                            const radius = particle.size * 0.65;
                            for (let i = 0; i < 3; i++) {
                                const x = radius * Math.cos(i * Math.PI / 3);
                                const y = radius * Math.sin(i * Math.PI / 3);
                                g.moveTo(-x, -y);
                                g.lineTo(x, y);
                            }
                            g.stroke();
                            return;
                        }
                        g.circle(0, 0, particle.size * (config.weather === 'frost' ? 0.25 : 0.38));
                        g.fill();
                        return;
                    }
                    if (config.weather === 'leaf') {
                        g.ellipse(0, 0, particle.size * 0.36, particle.size * 0.8);
                        g.fill();
                        g.moveTo(0, -particle.size * 0.68);
                        g.lineTo(0, particle.size * 0.68);
                        g.stroke();
                        return;
                    }
                    g.circle(0, 0, particle.size * 0.42);
                    g.fill();
                }
                isFallingWeather(weather) {
                    return weather === 'rain'
                        || weather === 'storm'
                        || weather === 'snow'
                        || weather === 'heavySnow'
                        || weather === 'frost'
                        || weather === 'leaf';
                }
                seed(index, salt) {
                    const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
                    return value - Math.floor(value);
                }
                lerp(min, max, ratio) {
                    return min + (max - min) * ratio;
                }
            };
            __decorate([
                property
            ], SolarTermWeatherSystem.prototype, "defaultSolarTerm", void 0);
            __decorate([
                property
            ], SolarTermWeatherSystem.prototype, "cycleTermsInPreview", void 0);
            SolarTermWeatherSystem = __decorate([
                ccclass('SolarTermWeatherSystem')
            ], SolarTermWeatherSystem);
            exports_1("SolarTermWeatherSystem", SolarTermWeatherSystem); cc_1.cclegacy._RF.pop();
        }
    };
});
System.register("chunks:///_virtual/SoundManager.ts", ["cc", "./UiFactory.ts"], function (exports_1, context_1) {
    "use strict";
    var cc_1, UiFactory_1, SOUND_KEYS, SoundManager;
    var __moduleName = context_1 && context_1.id;
    return {
        setters: [
            function (cc_1_1) {
                cc_1 = cc_1_1;
            },
            function (UiFactory_1_1) {
                UiFactory_1 = UiFactory_1_1;
            }
        ],
        execute: function () {
            SOUND_KEYS = ['click', 'slide', 'escape', 'wolf', 'eat', 'death', 'trap', 'win', 'lose', 'transition', 'undo', 'guide'];
            SoundManager = class SoundManager {
                constructor(host) {
                    this.clips = new Map();
                    this.music = null;
                    this.muted = false;
                    this.mix = { volume: 0.32 };
                    const effectsNode = new cc_1.Node('EffectAudio');
                    const musicNode = new cc_1.Node('BackgroundMusic');
                    host.addChild(effectsNode);
                    host.addChild(musicNode);
                    this.source = effectsNode.addComponent(cc_1.AudioSource);
                    this.musicSource = musicNode.addComponent(cc_1.AudioSource);
                    this.musicSource.loop = true;
                    this.musicSource.volume = this.mix.volume;
                    try {
                        this.muted = cc_1.sys.localStorage.getItem('crywolf-muted') === '1';
                    }
                    catch (_a) { }
                }
                bindToggle(node) {
                    var _a, _b;
                    const sprite = node.getComponent(cc_1.Sprite);
                    const mark = (_a = node.getChildByName('Muted')) !== null && _a !== void 0 ? _a : UiFactory_1.createUiNode(node, 'Muted', 32, 32);
                    const line = (_b = mark.getComponent(cc_1.Graphics)) !== null && _b !== void 0 ? _b : mark.addComponent(cc_1.Graphics);
                    line.clear();
                    line.strokeColor = new cc_1.Color(255, 114, 83);
                    line.lineWidth = 4;
                    line.moveTo(-13, -11);
                    line.lineTo(13, 15);
                    line.stroke();
                    const refresh = () => {
                        mark.active = this.muted;
                        sprite.grayscale = this.muted;
                    };
                    refresh();
                    UiFactory_1.bindButton(node, () => {
                        this.muted = !this.muted;
                        refresh();
                        if (this.muted)
                            this.musicSource.pause();
                        else
                            this.play('guide', 0.5);
                        try {
                            cc_1.sys.localStorage.setItem('crywolf-muted', this.muted ? '1' : '0');
                        }
                        catch (_a) { }
                    }).clickSoundEnabled = false;
                }
                async load() {
                    await Promise.all(SOUND_KEYS.map(async (key) => {
                        try {
                            const clip = await new Promise((resolve, reject) => {
                                cc_1.resources.load(`audio/${key}`, cc_1.AudioClip, (error, asset) => {
                                    if (error || !asset)
                                        reject(error !== null && error !== void 0 ? error : new Error(`Missing sound: ${key}`));
                                    else
                                        resolve(asset);
                                });
                            });
                            this.clips.set(key, clip);
                        }
                        catch (_a) {
                        }
                    }));
                    cc_1.resources.load('audio/bgm', cc_1.AudioClip, (error, asset) => {
                        if (error || !asset || !this.musicSource.isValid)
                            return;
                        this.music = asset;
                        this.playMusic();
                    });
                }
                play(key, volume = 1) {
                    if (this.muted)
                        return;
                    this.playMusic();
                    const clip = this.clips.get(key);
                    if (!clip)
                        return;
                    if (key === 'win' || key === 'lose') {
                        cc_1.Tween.stopAllByTarget(this.mix);
                        const update = () => { this.musicSource.volume = this.mix.volume; };
                        cc_1.tween(this.mix).to(0.08, { volume: 0.10 }, { onUpdate: update })
                            .delay(Math.max(0, clip.getDuration() - 0.3))
                            .to(0.52, { volume: 0.32 }, { onUpdate: update }).start();
                    }
                    this.source.playOneShot(clip, volume);
                }
                playMusic() {
                    if (this.muted || !this.music || this.musicSource.playing)
                        return;
                    if (this.musicSource.clip !== this.music)
                        this.musicSource.clip = this.music;
                    this.musicSource.play();
                }
            };
            exports_1("SoundManager", SoundManager);
        }
    };
});
System.register("chunks:///_virtual/UiBinding.ts",["cc"],(function(e){var n,r;return{setters:[function(e){n=e.cclegacy,r=e.Label}],execute:function(){function t(e,n){var r=e.getChildByPath(n);if(!r)throw new Error("Prefab "+e.name+" is missing node: "+n);return r}e({contentRoot:function(e){return t(e,"PrefabContent")},requireLabel:function(e){var n,t,i=null!=(n=e.getComponent(r))?n:null==(t=e.getChildByName("Label"))?void 0:t.getComponent(r);if(!i)throw new Error("Prefab node "+e.name+" is missing Label");return i},requireNode:t}),n._RF.push({},"a1b2cPU5fZHiaASNFZ4mrwB","UiBinding",void 0),n._RF.pop()}}}));

System.register("chunks:///_virtual/UIButton.ts",["./rollupPluginModLoBabelHelpers.js","cc"],(function(e){var n,t,i,l,o,c,r;return{setters:[function(e){n=e.applyDecoratedDescriptor,t=e.inheritsLoose,i=e.initializerDefineProperty,l=e.assertThisInitialized},function(e){o=e.cclegacy,c=e._decorator,r=e.Button}],execute:function(){var a,u,s,p,d,h,f;o._RF.push({},"a1b2cPU5fZHiaASNFZ4mrwE","UIButton",void 0);var y=c.ccclass,b=c.property;e("UIButton",(a=y("UIButton"),u=b({min:0,max:1,slide:!0,step:.01}),a(((f=function(e){function n(){for(var n,t=arguments.length,o=new Array(t),c=0;c<t;c++)o[c]=arguments[c];return n=e.call.apply(e,[this].concat(o))||this,i(n,"clickSoundEnabled",d,l(n)),i(n,"clickVolume",h,l(n)),n}t(n,e),n.setClickSoundPlayer=function(e){n.clickSoundPlayer=e};var o=n.prototype;return o.onEnable=function(){e.prototype.onEnable.call(this),this.node.on(r.EventType.CLICK,this.handleClick,this)},o.onDisable=function(){this.node.off(r.EventType.CLICK,this.handleClick,this),e.prototype.onDisable.call(this)},o.handleClick=function(){this.clickSoundEnabled&&this.interactable&&(null==n.clickSoundPlayer||n.clickSoundPlayer(this.clickVolume))},n}(r)).clickSoundPlayer=null,d=n((p=f).prototype,"clickSoundEnabled",[b],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return!0}}),h=n(p.prototype,"clickVolume",[u],{configurable:!0,enumerable:!0,writable:!0,initializer:function(){return.75}}),s=p))||s));o._RF.pop()}}}));

System.register("chunks:///_virtual/UiFactory.ts",["cc","./UIButton.ts"],(function(t){var e,n,o,i,r,a,l,c,u,f,d,s,m,h;return{setters:[function(t){e=t.cclegacy,n=t.Node,o=t.Layers,i=t.UITransform,r=t.Graphics,a=t.Color,l=t.Sprite,c=t.Label,u=t.HorizontalTextAlignment,f=t.VerticalTextAlignment,d=t.Button,s=t.LabelOutline,m=t.Vec3},function(t){h=t.UIButton}],execute:function(){function v(t,e,r,a,l,c){void 0===l&&(l=0),void 0===c&&(c=0);var u=new n(e);return u.layer=o.Enum.UI_2D,t.addChild(u),u.setPosition(l,c,0),u.addComponent(i).setContentSize(r,a),u}function C(t,e,n,o){var i,l,c,u=null!=(i=t.getComponent(r))?i:t.addComponent(r);u.clear();var f,d=Math.max(0,Math.min(null!=(l=o.radius)?l:0,e/2,n/2));(u.fillColor=o.fill,u.roundRect(-e/2,-n/2,e,n,d),u.fill(),o.stroke&&(null!=(c=o.lineWidth)?c:0)>0)&&(u.lineWidth=null!=(f=o.lineWidth)?f:1,u.strokeColor=o.stroke,u.roundRect(-e/2,-n/2,e,n,d),u.stroke());if(o.fill.a>40&&e>=24&&n>=20){var s=Math.max(2,Math.min(5,Math.floor(.08*Math.min(e,n)))),m=new a(Math.min(255,o.fill.r+34),Math.min(255,o.fill.g+30),Math.min(255,o.fill.b+22),Math.min(150,o.fill.a)),h=new a(Math.max(0,o.fill.r-38),Math.max(0,o.fill.g-34),Math.max(0,o.fill.b-28),Math.min(170,o.fill.a));u.fillColor=m,u.rect(-e/2+s,n/2-s-2,e-2*s,2),u.rect(-e/2+s,-n/2+s,2,n-2*s),u.fill(),u.fillColor=h,u.rect(-e/2+s,-n/2+s,e-2*s,3),u.rect(e/2-s-3,-n/2+s,3,n-2*s),u.fill()}return u}function M(t,e,n,o,i,r,a){var l=v(t,e,n,o,i,r);return C(l,n,o,a),l}function p(t,e,n,o,r,a,c){void 0===a&&(a=0),void 0===c&&(c=0);var u=v(t,e,o,r,a,c),f=u.addComponent(l);return f.sizeMode=l.SizeMode.CUSTOM,f.spriteFrame=n,u.getComponent(i).setContentSize(o,r),u}function w(t,e,n,o,i,r,a,l,d){void 0===l&&(l=0),void 0===d&&(d=0);var s=v(t,e,o,i,l,d).addComponent(c);return s.string=n,s.fontSize=r,s.lineHeight=Math.max(r+4,Math.floor(i/2)),s.color=a,s.horizontalAlign=u.CENTER,s.verticalAlign=f.CENTER,s.overflow=c.Overflow.SHRINK,s.useSystemFont=!0,s.fontFamily="Microsoft YaHei",s}t({bindButton:S,createCoverSprite:function(t,e,n,o,i){var r=n.rect.width||o,a=n.rect.height||i,l=Math.max(o/r,i/a);return p(t,e,n,r*l,a*l)},createLabel:w,createPanel:M,createSprite:p,createSpriteButton:function(t,e,n,o,i,r,a,l){var c=p(t,e,n,o,i,r,a);return S(c,l),c},createTextButton:function(t,e,n,o,i,r,l,c,u){void 0===u&&(u=!1);var f=M(t,e,o,i,r,l,{fill:u?new a(78,116,62,244):new a(244,214,145,244),stroke:new a(91,61,24,220),lineWidth:2,radius:6}),d=w(f,e+"Label",n,o-10,i-4,Math.min(18,Math.floor(.45*i)),u?new a(255,246,216):new a(78,52,23)).node.addComponent(s);return d.color=u?new a(37,54,29,230):new a(255,237,184,210),d.width=u?2:1,S(f,c),f},createUiNode:v,drawPanel:C,setNodePosition:function(t,e){t.setPosition(new m(e.x,e.y,0))}}),e._RF.push({},"843730ASNFIgINX2cCx18QP","UiFactory",void 0);var g=new WeakMap;function S(t,e){var n,o=null!=(n=t.getComponent(h))?n:t.addComponent(h);o.transition=d.Transition.SCALE,o.zoomScale=.94;var i=g.get(t);return i&&t.off(d.EventType.CLICK,i),t.on(d.EventType.CLICK,e),g.set(t,e),o}e._RF.pop()}}}));

System.register("chunks:///_virtual/UiLayerLevel.ts",["cc"],(function(e){var i;return{setters:[function(e){i=e.cclegacy}],execute:function(){var r;i._RF.push({},"a1b2cPU5fZHiaASNFZ4mrwD","UiLayerLevel",void 0);var u=e("UiLayerLevel",function(e){return e[e.View=1]="View",e[e.Pop=2]="Pop",e[e.Guide=3]="Guide",e}({}));e("UI_LAYER_ORDER",[u.View,u.Pop,u.Guide]),e("UI_LAYER_NODE_NAMES",((r={})[u.View]="View",r[u.Pop]="Pop",r[u.Guide]="Guide",r));i._RF.pop()}}}));

System.register("chunks:///_virtual/UiLayerManager.ts",["./rollupPluginModLoBabelHelpers.js","cc","./UiLayerLevel.ts"],(function(e){var t,n,r,s,i,a,o;return{setters:[function(e){t=e.createForOfIteratorHelperLoose,n=e.createClass},function(e){r=e.cclegacy,s=e.UITransform,i=e.instantiate},function(e){a=e.UI_LAYER_ORDER,o=e.UiLayerLevel}],execute:function(){r._RF.push({},"a1b2cPU5fZHiaASNFZ4mrwF","UiLayerManager",void 0);e("UiLayerManager",function(){function e(e){this.currents=new Map,this.persistents=new Set,this.layers=e}var r=e.prototype;return r.getLayerRoot=function(e){var t=this.layers[e];if(null==t||!t.isValid)throw new Error("Missing UI layer node for level "+e);return t},r.registerPersistent=function(e){this.persistents.add(e)},r.isPersistent=function(e){return!!e&&this.persistents.has(e)},r.showPersistent=function(e,t,n,r,i){var a,o,l,u;if(this.currents.get(e)===t&&t.active)return i&&(t.name=i),(null!=(l=t.getComponent(s))?l:t.addComponent(s)).setContentSize(n,r),null==(u=t.getChildByName("PrefabContent"))||u.setScale(1,1,1),t;this.close(e),this.persistents.add(t),i&&(t.name=i);var c=this.getLayerRoot(e);return t.parent!==c&&c.addChild(t),t.active=!0,t.setPosition(0,0,0),(null!=(a=t.getComponent(s))?a:t.addComponent(s)).setContentSize(n,r),null==(o=t.getChildByName("PrefabContent"))||o.setScale(1,1,1),this.currents.set(e,t),t},r.showPrefab=function(e,t,n,r,a){var o,l;this.close(e);var u=this.getLayerRoot(e),c=i(t);return a&&(c.name=a),u.addChild(c),c.setPosition(0,0,0),(null!=(o=c.getComponent(s))?o:c.addComponent(s)).setContentSize(n,r),null==(l=c.getChildByName("PrefabContent"))||l.setScale(1,1,1),this.currents.set(e,c),c},r.close=function(e){var t=this.currents.get(e);null!=t&&t.isValid&&(t.active=!1,this.persistents.has(t)||t.destroy()),this.currents.delete(e)},r.closeFrom=function(e){for(var n,r=t(a);!(n=r()).done;){var s=n.value;s>=e&&this.close(s)}},r.getCurrentName=function(e){var t,n;return null!=(t=null==(n=this.currents.get(e))?void 0:n.name)?t:null},n(e,[{key:"currentViewName",get:function(){return this.getCurrentName(o.View)}}]),e}());r._RF.pop()}}}));

System.register("chunks:///_virtual/UiLogicBase.ts",["cc"],(function(i){var e;return{setters:[function(i){e=i.cclegacy}],execute:function(){e._RF.push({},"67daan7OC1GqYwMNhV4FRHQ","UiLogicBase",void 0);i("UiLogicBase",(function(i){this.layer=void 0,this.layer=i}));e._RF.pop()}}}));

System.register("chunks:///_virtual/ViewManager.ts",["./rollupPluginModLoBabelHelpers.js","cc","./UiLayerLevel.ts","./UiLayerManager.ts"],(function(e){var r,n,t,i,a,s,o,u,c;return{setters:[function(e){r=e.createClass,n=e.extends,t=e.asyncToGenerator,i=e.regeneratorRuntime},function(e){a=e.cclegacy,s=e.resources,o=e.Prefab},function(e){u=e.UiLayerLevel},function(e){c=e.UiLayerManager}],execute:function(){a._RF.push({},"b1c2dPk9aZHiaASNFZ4mr0B","ViewManager",void 0);var l={UIMain:{layer:u.View,persistent:!0,sceneResident:!0},UIGame:{path:"ui/screens/UIGame",layer:u.View},UIEditor:{path:"ui/screens/UIEditor",layer:u.View},UIGuide:{path:"ui/screens/UIGuide",layer:u.Guide},UIResultModal:{path:"ui/popups/UIResultModal",layer:u.Pop}};e("ViewManager",function(){function e(e){this.layers=void 0,this.catalog=n({},l),this.prefabs=new Map,this.mainRoot=null,this.layers=new c(e)}var a=e.prototype;return a.getLayerRoot=function(e){return this.layers.getLayerRoot(e)},a.isPersistent=function(e){return this.layers.isPersistent(e)},a.load=function(){var e=t(i().mark((function e(){var r,n=this;return i().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:return r=Object.keys(this.catalog).filter((function(e){var r=n.catalog[e];return!!r.path&&!r.sceneResident})),e.next=3,Promise.all(r.map((function(e){return n.loadOne(e)})));case 3:case"end":return e.stop()}}),e,this)})));return function(){return e.apply(this,arguments)}}(),a.prepareMainScreen=function(e,r){return this.bindMainScreen(),this.layers.showPersistent(u.View,this.requireMainScreen(),e,r,"UIMain")},a.register=function(e,r){this.catalog[e]=r},a.loadOne=function(){var e=t(i().mark((function e(r){var n,t;return i().wrap((function(e){for(;;)switch(e.prev=e.next){case 0:if(n=this.catalog[r]){e.next=3;break}throw new Error("Unknown view: "+r);case 3:if(!n.sceneResident&&n.path){e.next=5;break}return e.abrupt("return");case 5:if(!this.prefabs.has(r)){e.next=7;break}return e.abrupt("return");case 7:return e.next=9,new Promise((function(e,r){s.load(n.path,o,(function(t,i){!t&&i?e(i):r(null!=t?t:new Error("Missing view prefab: "+n.path))}))}));case 9:t=e.sent,this.prefabs.set(r,t);case 11:case"end":return e.stop()}}),e,this)})));return function(r){return e.apply(this,arguments)}}(),a.show=function(e,r,n){var t=this.catalog[e];if(!t)throw new Error("Unknown view: "+e);if(t.layer===u.View&&this.layers.closeFrom(u.Pop),t.persistent||t.sceneResident)return this.layers.showPersistent(t.layer,this.requireMainScreen(),r,n,e);var i=this.requirePrefab(e);return this.layers.showPrefab(t.layer,i,r,n,e)},a.close=function(e){this.layers.close(e)},a.closeFrom=function(e){this.layers.closeFrom(e)},a.requirePrefab=function(e){var r=this.prefabs.get(e);if(!r)throw new Error("View prefab not loaded: "+e);return r},a.bindMainScreen=function(){var e,r=this.layers.getLayerRoot(u.View),n=null!=(e=this.mainRoot)&&e.isValid?this.mainRoot:r.getChildByName("UIMain");if(null==n||!n.isValid)throw new Error("Main scene is missing UIMain under View");n.parent!==r&&r.addChild(n),this.mainRoot=n,this.layers.registerPersistent(n)},a.requireMainScreen=function(){var e,r;if(null!=(e=this.mainRoot)&&e.isValid||this.bindMainScreen(),null==(r=this.mainRoot)||!r.isValid)throw new Error("Main scene is missing UIMain under View");return this.mainRoot},r(e,[{key:"currentViewName",get:function(){return this.layers.currentViewName}}]),e}());a._RF.pop()}}}));

System.register("chunks:///_virtual/ViewportRules.ts",["cc"],(function(o){var t;return{setters:[function(o){t=o.cclegacy}],execute:function(){o({chooseFollowSheep:function(o,t){if(0===o.sheep.length)return null;if(!t)return o.sheep[0];var r=new Map(t.movements.map((function(o){return[o.key,o]})));return[].concat(o.sheep).sort((function(o,t){var n=r.get(o.key),e=function(o){return o?Math.abs(o.to.row-o.from.row)+Math.abs(o.to.col-o.from.col):-1};return e(r.get(t.key))-e(n)}))[0]},clampViewport:n,isInViewport:function(o,t){return o.row>=t.row&&o.row<t.row+r&&o.col>=t.col&&o.col<t.col+r},positionAlongMovement:function(o,t){var r=Math.max(0,Math.min(1,t));return{row:o.from.row+(o.to.row-o.from.row)*r,col:o.from.col+(o.to.col-o.from.col)*r}},viewportAround:function(o,t,e){return n({row:o.row-Math.floor(r/2),col:o.col-Math.floor(r/2)},t,e)},viewportAroundContinuous:function(o,t,n){return{row:Math.max(0,Math.min(Math.max(0,t-r),o.row-Math.floor(r/2))),col:Math.max(0,Math.min(Math.max(0,n-r),o.col-Math.floor(r/2)))}}}),t._RF.push({},"f10adedAbZMMYF8lACaN/hR","ViewportRules",void 0);var r=o("VIEWPORT_SIZE",6);function n(o,t,n){return{row:Math.max(0,Math.min(Math.max(0,t-r),Math.floor(o.row))),col:Math.max(0,Math.min(Math.max(0,n-r),Math.floor(o.col)))}}t._RF.pop()}}}));

(function(r) {
  r('virtual:///prerequisite-imports/main', 'chunks:///_virtual/main'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});