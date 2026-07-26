import { Color, EventTouch, Node, UITransform, Vec3 } from 'cc';
import { GameState, GuideDefinition } from '../../domain/GameTypes';
import { BoardView } from '../../presentation/BoardView';
import { ProgressStore } from '../../storage/ProgressStore';
import { SoundManager } from '../SoundManager';
import { drawPanel } from '../UiFactory';
import { requireNode } from '../core/UiBinding';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { GuideScreenUI } from './GuideScreenUI';

export interface GuideScreenActions {
    onClosed(): void;
}

export class GuideScreenLogic extends UiLogicBase {
    private guideLineIndex = 0;
    private activeGuide: GuideDefinition | null = null;

    public constructor(
        private readonly ui: GuideScreenUI,
        private readonly sounds: SoundManager,
        private readonly store: ProgressStore,
        private readonly seenGuideLevels: Set<number>,
        private readonly screenWidth: number,
        private readonly screenHeight: number,
        private readonly actions: GuideScreenActions,
    ) {
        super(UiLayerLevel.Guide);
    }

    public get active(): GuideDefinition | null {
        return this.activeGuide;
    }

    /**
     * @param highlightNode 可选：传入具体节点时高亮该节点（如小地图）；否则按格子 highlight。
     */
    public bind(
        guide: GuideDefinition,
        state: GameState,
        board: BoardView,
        layerRoot: Node,
        highlightNode?: Node | null,
    ): boolean {
        const spot = highlightNode
            ? this.spotFromNode(highlightNode, layerRoot)
            : this.spotFromCell(guide, state, board, layerRoot);
        if (!spot) return false;

        this.activeGuide = guide;
        this.guideLineIndex = 0;
        this.sounds.play('guide', 0.7);
        this.layoutGuideShade(spot.x, spot.y, spot.width, spot.height);
        this.ui.spotlight.setPosition(spot.x, spot.y, 0);
        this.ui.spotlight.getComponent(UITransform)!.setContentSize(spot.width, spot.height);
        drawPanel(this.ui.spotlight, spot.width, spot.height, {
            fill: new Color(255, 255, 255, 0),
            stroke: new Color(255, 236, 150, 245),
            lineWidth: 3,
            radius: 9,
        });
        this.ui.guideText.string = guide.lines[0];
        this.ui.root.on(Node.EventType.TOUCH_END, (event: EventTouch) => {
            event.propagationStopped = true;
            this.advanceGuide();
        });
        return true;
    }

    public close(markSeen: boolean): void {
        if (markSeen && this.activeGuide) {
            this.seenGuideLevels.add(this.activeGuide.level);
            this.store.saveSeenGuideLevels(this.seenGuideLevels);
        }
        this.activeGuide = null;
        this.guideLineIndex = 0;
        this.actions.onClosed();
    }

    private spotFromCell(
        guide: GuideDefinition,
        state: GameState,
        board: BoardView,
        layerRoot: Node,
    ): { x: number; y: number; width: number; height: number } | null {
        if (guide.highlight.type !== 'cell') return null;
        board.focusCell(guide.highlight.row, guide.highlight.col, state);
        board.render(state);
        const world = board.getCellWorldPosition(guide.highlight.row, guide.highlight.col);
        if (!world) return null;
        const local = layerRoot.getComponent(UITransform)!.convertToNodeSpaceAR(world);
        const size = board.getCellSize() + 10;
        return { x: local.x, y: local.y, width: size, height: size };
    }

    private spotFromNode(
        node: Node,
        layerRoot: Node,
    ): { x: number; y: number; width: number; height: number } | null {
        if (!node.isValid) return null;
        const transform = node.getComponent(UITransform);
        if (!transform) return null;
        const world = transform.convertToWorldSpaceAR(new Vec3(0, 0, 0));
        const local = layerRoot.getComponent(UITransform)!.convertToNodeSpaceAR(world);
        const pad = 14;
        return {
            x: local.x,
            y: local.y,
            width: transform.width + pad,
            height: transform.height + pad,
        };
    }

    private layoutGuideShade(spotX: number, spotY: number, spotWidth: number, spotHeight: number): void {
        const left = -this.screenWidth / 2;
        const right = this.screenWidth / 2;
        const bottom = -this.screenHeight / 2;
        const top = this.screenHeight / 2;
        const spotLeft = spotX - spotWidth / 2;
        const spotRight = spotX + spotWidth / 2;
        const spotBottom = spotY - spotHeight / 2;
        const spotTop = spotY + spotHeight / 2;
        const setRect = (name: string, width: number, height: number, x: number, y: number): void => {
            const node = requireNode(this.ui.content, name);
            node.setPosition(x, y, 0);
            node.getComponent(UITransform)!.setContentSize(Math.max(0, width), Math.max(0, height));
        };
        setRect('GuideShadeTop', this.screenWidth, top - spotTop, 0, (top + spotTop) / 2);
        setRect('GuideShadeBottom', this.screenWidth, spotBottom - bottom, 0, (spotBottom + bottom) / 2);
        setRect('GuideShadeLeft', spotLeft - left, spotHeight, (left + spotLeft) / 2, spotY);
        setRect('GuideShadeRight', right - spotRight, spotHeight, (spotRight + right) / 2, spotY);
    }

    private advanceGuide(): void {
        if (!this.activeGuide) return;
        this.sounds.play('guide', 0.55);
        if (this.guideLineIndex < this.activeGuide.lines.length - 1) {
            this.guideLineIndex += 1;
            this.ui.guideText.string = this.activeGuide.lines[this.guideLineIndex];
            return;
        }
        this.seenGuideLevels.add(this.activeGuide.level);
        this.store.saveSeenGuideLevels(this.seenGuideLevels);
        this.close(false);
    }
}
