import { Label, Node, UITransform, Widget } from 'cc';
import { contentRoot, requireLabel, requireNode } from '../core/UiBinding';

export class GameScreenUI {
    public readonly root: Node;
    public readonly content: Node;
    public readonly top: Node;
    public readonly bottom: Node;
    public readonly season: Node;
    public readonly homeButton: Node;
    public readonly replayButton: Node;
    public readonly previousButton: Node;
    public readonly nextButton: Node;
    public readonly undoButton: Node;
    public readonly settingButton: Node;
    public readonly levelNumber: Label;
    public readonly levelTitle: Label;
    public readonly moves: Label;
    public readonly message: Label;
    public readonly boardHost: Node;
    public readonly sheepLabel: Label;
    public readonly goalLabel: Label;
    public readonly wolfLabel: Label;

    public constructor(screenRoot: Node) {
        this.root = screenRoot;
        this.content = contentRoot(screenRoot);
        this.top = requireNode(this.content, 'TopContainer');
        this.bottom = requireNode(this.content, 'BottomContainer');
        const topPanel = requireNode(this.top, 'TopPanel');
        this.homeButton = requireNode(topPanel, 'HomeButton');
        this.replayButton = requireNode(topPanel, 'ReplayButton');
        this.previousButton = requireNode(topPanel, 'PreviousButton');
        this.nextButton = requireNode(topPanel, 'NextButton');
        this.undoButton = requireNode(topPanel, 'UndoButton');
        this.settingButton = requireNode(topPanel, 'SettingButton');
        this.season = requireNode(this.top, 'SeasonBar');
        this.levelNumber = requireNode(this.season, 'LevelNumber').getComponent(Label)!;
        this.levelTitle = requireNode(this.season, 'LevelTitle').getComponent(Label)!;
        this.moves = requireLabel(requireNode(this.season, 'Moves'));
        this.message = requireLabel(requireNode(this.bottom, 'Message'));
        this.boardHost = requireNode(this.content, 'MiddleContainer/BoardHost');
        this.sheepLabel = requireLabel(requireNode(this.bottom, 'SheepStatus'));
        this.goalLabel = requireLabel(requireNode(this.bottom, 'GoalStatus'));
        this.wolfLabel = requireLabel(requireNode(this.bottom, 'WolfStatus'));
    }

    public layout(width: number, height: number): void {
        const unit = typeof window === 'undefined' ? 1 : height / window.innerHeight;
        let topInset = 0;
        let bottomInset = 0;
        if (typeof document !== 'undefined') {
            const probe = document.createElement('div');
            probe.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
            document.body.appendChild(probe);
            const style = getComputedStyle(probe);
            topInset = parseFloat(style.paddingTop) || 0;
            bottomInset = parseFloat(style.paddingBottom) || 0;
            probe.remove();
        }
        this.root.getComponent(UITransform)!.setContentSize(width, height);
        this.content.getComponent(UITransform)!.setContentSize(width, height);
        const top = height / 2 - (100 + topInset) * unit;
        const bottom = height / 2 - (100 + bottomInset) * unit;
        const halfBoard = this.boardHost.getComponent(UITransform)!.height / 2;
        const topHeight = this.top.getComponent(UITransform)!.height;
        const bottomHeight = this.sheepLabel.node.parent!.getComponent(UITransform)!.height;
        const topEdge = this.season.position.y + this.season.getComponent(UITransform)!.height / 2;
        // Keep the board centered independently of asymmetric safe areas.
        const scale = Math.max(0.1, Math.min(1, top / (halfBoard + topHeight + 8), bottom / (halfBoard + bottomHeight + 46)));
        const middle = this.boardHost.parent!;
        for (const node of [this.top, middle, this.bottom]) node.setScale(scale, scale, 1);
        this.top.getComponent(Widget)!.enabled = false;
        this.bottom.getComponent(Widget)!.enabled = false;
        this.top.setPosition(0, top - topEdge * scale, 0);
        this.bottom.setPosition(0, -bottom + bottomHeight / 2 * scale, 0);
        middle.setPosition(0, 0, 0);
    }
}
