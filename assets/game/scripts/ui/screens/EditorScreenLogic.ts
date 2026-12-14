import { Color, Label, Mask, Node, UITransform } from 'cc';
import {
    BOX_IDS,
    OBSTACLE_IDS,
    SHEEP_IDS,
    TRAP_IDS,
    VILLAGE_IDS,
    WOLF_IDS,
} from '../../domain/EntityCatalog';
import { createInitialState } from '../../domain/GameRules';
import {
    buildLevel,
    clampEditorSize,
    createEmptyMap,
    exportLevelJson,
    placeTile,
    resizeMap,
} from '../../domain/LevelEditorRules';
import { LevelDefinition } from '../../domain/GameTypes';
import { AssetCatalog } from '../../presentation/AssetCatalog';
import { BoardView } from '../../presentation/BoardView';
import { ProgressStore } from '../../storage/ProgressStore';
import { BoardItemFactory } from '../items/BoardItemFactory';
import { SoundManager } from '../SoundManager';
import { bindButton, createPanel, createSprite } from '../UiFactory';
import { requireNode } from '../core/UiBinding';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { EditorScreenUI } from './EditorScreenUI';

interface EditorTool {
    label: string;
    id: number;
}

interface EditorGroup {
    key: string;
    label: string;
    tools: EditorTool[];
}

export const EDITOR_GROUPS: EditorGroup[] = [
    { key: 'sheep', label: '小羊', tools: SHEEP_IDS.slice(0, 5).map((id, index) => ({ label: `羊${index + 1}`, id })) },
    { key: 'wolf', label: '野狼', tools: WOLF_IDS.slice(0, 5).map((id, index) => ({ label: `狼${index + 1}`, id })) },
    { key: 'village', label: '羊村', tools: VILLAGE_IDS.slice(0, 4).map((id, index) => ({ label: `羊村${index + 1}`, id })) },
    { key: 'obstacle', label: '障碍', tools: [
        { label: '池塘', id: OBSTACLE_IDS[0] },
        { label: '树林', id: OBSTACLE_IDS[1] },
    ] },
    { key: 'box', label: '箱子', tools: BOX_IDS.slice(0, 4).map((id, index) => ({ label: `箱子${index + 1}`, id })) },
    { key: 'trap', label: '陷阱', tools: TRAP_IDS.slice(0, 4).map((id, index) => ({ label: `陷阱${index + 1}`, id })) },
];

export interface EditorScreenActions {
    onHome(): void;
    onPlay(level: LevelDefinition): void;
    onRebuild(): void;
    scheduleOnce(callback: () => void, delay?: number): void;
    isEditorActive(): boolean;
}

export class EditorScreenLogic extends UiLogicBase {
    public board: BoardView | null = null;
    private ui: EditorScreenUI | null = null;

    private editorRows = 6;
    private editorCols = 6;
    private editorGoal = 1;
    private editorMap = createEmptyMap(6, 6);
    private selectedEditorGroup = 'sheep';
    private selectedEditorId: number = SHEEP_IDS[0];
    private editorMessage = '';
    private editorScreenRefreshScheduled = false;
    private editorPaletteRefreshScheduled = false;

    public constructor(
        private readonly assets: AssetCatalog,
        private readonly items: BoardItemFactory,
        private readonly sounds: SoundManager,
        private readonly store: ProgressStore,
        private readonly actions: EditorScreenActions,
    ) {
        super(UiLayerLevel.View);
    }

    public attach(ui: EditorScreenUI): void {
        this.ui = ui;
    }

    public loadSavedLevel(): void {
        const saved = this.store.loadCustomLevel();
        if (!saved) return;
        this.editorMap = saved.map.map((row) => [...row]);
        this.editorRows = saved.map.length;
        this.editorCols = saved.map[0]?.length ?? 1;
        this.editorGoal = saved.goal;
    }

    public bind(): void {
        if (!this.ui) throw new Error('EditorScreenLogic requires attach() before bind()');
        const ui = this.ui;
        ui.goalValue.string = `目标 ${this.editorGoal}`;
        ui.rowsValue.string = `行 ${this.editorRows}`;
        ui.colsValue.string = `列 ${this.editorCols}`;

        bindButton(ui.homeButton, () => this.actions.onHome());
        bindButton(requireNode(ui.top, 'GoalMinus'), () => this.changeEditorGoal(-1));
        bindButton(requireNode(ui.top, 'GoalPlus'), () => this.changeEditorGoal(1));
        bindButton(requireNode(ui.top, 'RowsMinus'), () => this.changeEditorSize(-1, 0));
        bindButton(requireNode(ui.top, 'RowsPlus'), () => this.changeEditorSize(1, 0));
        bindButton(requireNode(ui.top, 'ColsMinus'), () => this.changeEditorSize(0, -1));
        bindButton(requireNode(ui.top, 'ColsPlus'), () => this.changeEditorSize(0, 1));
        bindButton(requireNode(ui.top, 'ResizeMap'), () => this.board?.center());
        bindButton(requireNode(ui.top, 'ClearButton'), () => this.clearEditor());
        bindButton(requireNode(ui.top, 'PlayButton'), () => this.actions.onPlay(this.buildEditorLevel()));
        bindButton(requireNode(ui.top, 'SaveButton'), () => void this.saveEditorLevel());

        const boardSize = ui.boardHost.getComponent(UITransform)!;
        ui.boardHost.addComponent(Mask);
        this.board = new BoardView(ui.boardHost, this.assets, this.items, {
            width: boardSize.width,
            height: boardSize.height,
            editorMode: true,
            onCellPress: (row, col) => this.placeEditorTile(row, col),
        });
        this.renderEditorBoard();

        EDITOR_GROUPS.forEach((group) => {
            bindButton(requireNode(ui.editorTabs, `Tab-${group.key}`), () => {
                this.selectedEditorGroup = group.key;
                this.selectedEditorId = group.tools[0].id;
                this.editorMessage = `已切换：${group.label}`;
                this.scheduleEditorPaletteRefresh();
            });
        });
        this.refreshEditorPalette();
        this.updateEditorMessage();
    }

    public buildEditorLevel(): LevelDefinition {
        return buildLevel(this.editorMap, this.editorGoal, 0, '自定义关卡');
    }

    private refreshEditorPalette(): void {
        if (!this.ui?.bottom.isValid) return;
        this.ui.palette.destroyAllChildren();
        for (const group of EDITOR_GROUPS) {
            const tab = requireNode(this.ui.editorTabs, `Tab-${group.key}`).getComponent(Label)!;
            tab.color = group.key === this.selectedEditorGroup ? new Color(255, 213, 91) : new Color(239, 249, 230);
        }
        this.buildEditorPalette(this.ui.palette);
        this.updateEditorMessage();
    }

    private scheduleEditorPaletteRefresh(): void {
        if (this.editorPaletteRefreshScheduled) return;
        this.editorPaletteRefreshScheduled = true;
        this.actions.scheduleOnce(() => {
            this.editorPaletteRefreshScheduled = false;
            if (this.ui?.bottom.isValid && this.actions.isEditorActive()) {
                this.refreshEditorPalette();
            }
        });
    }

    private scheduleEditorScreenRefresh(): void {
        if (this.editorScreenRefreshScheduled) return;
        this.editorScreenRefreshScheduled = true;
        this.actions.scheduleOnce(() => {
            this.editorScreenRefreshScheduled = false;
            if (this.actions.isEditorActive()) this.actions.onRebuild();
        });
    }

    private renderEditorBoard(): void {
        if (!this.board) return;
        this.board.render(createInitialState(buildLevel(
            this.editorMap,
            this.editorGoal,
            0,
            '自定义关卡',
        )));
    }

    private buildEditorPalette(parent: Node): void {
        const group = EDITOR_GROUPS.find((candidate) => candidate.key === this.selectedEditorGroup) ?? EDITOR_GROUPS[0];
        const slotWidth = 52;
        const startX = -(group.tools.length - 1) * slotWidth / 2;
        group.tools.forEach((tool, index) => {
            const selected = tool.id === this.selectedEditorId;
            const slot = createPanel(parent, `Tool-${tool.id}`, 46, 44, startX + index * slotWidth, 0, {
                fill: selected ? new Color(255, 238, 165, 70) : new Color(255, 255, 255, 0),
                stroke: selected ? new Color(255, 246, 178, 250) : new Color(255, 255, 255, 0),
                lineWidth: selected ? 3 : 0,
                radius: 4,
            });
            const frame = this.assets.forTile(tool.id);
            if (frame) createSprite(slot, `ToolArt-${tool.id}`, frame, 40, 40);
            bindButton(slot, () => {
                this.selectedEditorId = tool.id;
                this.editorMessage = tool.id ? `已选择：${tool.label}` : '已选择：擦除';
                this.scheduleEditorPaletteRefresh();
            });
        });
    }

    private placeEditorTile(row: number, col: number): void {
        this.sounds.play('click', 0.55);
        const current = this.editorMap[row]?.[col] ?? 0;
        const nextId = current === 0 ? this.selectedEditorId : 0;
        this.editorMap = placeTile(this.editorMap, row, col, nextId);
        const state = createInitialState(this.buildEditorLevel());
        this.board?.updateEditorCell(row, col, nextId, state);
        this.editorMessage = nextId === 0 ? '已清除当前格子' : '已放置角色';
        this.updateEditorMessage();
    }

    private changeEditorGoal(delta: number): void {
        this.editorGoal = Math.min(10, Math.max(1, this.editorGoal + delta));
        this.editorMessage = `逃离目标：${this.editorGoal}`;
        this.scheduleEditorScreenRefresh();
    }

    private changeEditorSize(rowDelta: number, colDelta: number): void {
        const rows = clampEditorSize(this.editorRows + rowDelta, this.editorRows);
        const cols = clampEditorSize(this.editorCols + colDelta, this.editorCols);
        if (rows === this.editorRows && cols === this.editorCols) return;
        this.editorRows = rows;
        this.editorCols = cols;
        this.editorMap = resizeMap(this.editorMap, rows, cols);
        this.editorMessage = `已生成 ${rows} 行 × ${cols} 列地图`;
        this.scheduleEditorScreenRefresh();
    }

    private clearEditor(): void {
        this.editorMap = createEmptyMap(this.editorRows, this.editorCols);
        this.editorMessage = '已清空地图';
        this.renderEditorBoard();
        this.updateEditorMessage();
    }

    private updateEditorMessage(): void {
        if (this.ui?.message.isValid) this.ui.message.string = this.editorMessage;
    }

    private async saveEditorLevel(): Promise<void> {
        const level = this.buildEditorLevel();
        const json = exportLevelJson(level);
        this.store.saveCustomLevel(level);
        this.editorMessage = '关卡已保存到本机';
        this.updateEditorMessage();
        const copied = await Promise.race([
            this.copyText(json),
            new Promise<boolean>((resolve) => this.actions.scheduleOnce(() => resolve(false), 1)),
        ]);
        if (copied) {
            this.editorMessage = '关卡已保存，数据已复制到剪贴板';
            this.updateEditorMessage();
        }
    }

    private async copyText(text: string): Promise<boolean> {
        const platform = globalThis as unknown as {
            wx?: { setClipboardData(options: { data: string; success(): void; fail(): void }): void };
            navigator?: { clipboard?: { writeText(value: string): Promise<void> } };
        };
        if (platform.wx?.setClipboardData) {
            return new Promise((resolve) => {
                platform.wx!.setClipboardData({ data: text, success: () => resolve(true), fail: () => resolve(false) });
            });
        }
        if (platform.navigator?.clipboard?.writeText) {
            try {
                await platform.navigator.clipboard.writeText(text);
                return true;
            } catch {
                return false;
            }
        }
        return false;
    }
}
