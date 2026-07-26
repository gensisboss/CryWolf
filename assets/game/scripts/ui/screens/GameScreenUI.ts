import { Label, Node } from 'cc';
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
    public readonly boardHost: Node;
    public readonly sheepLabel: Label;
    public readonly goalLabel: Label;
    public readonly wolfLabel: Label;
    public readonly messageLabel: Label;

    public constructor(screenRoot: Node) {
        this.root = screenRoot;
        this.content = contentRoot(screenRoot);
        this.top = requireNode(this.content, 'TopContainer');
        this.bottom = requireNode(this.content, 'BottomContainer');
        this.homeButton = requireNode(this.top, 'HomeButton');
        this.replayButton = requireNode(this.top, 'ReplayButton');
        this.previousButton = requireNode(this.top, 'PreviousButton');
        this.nextButton = requireNode(this.top, 'NextButton');
        this.undoButton = requireNode(this.top, 'UndoButton');
        this.settingButton = requireNode(this.top, 'SettingButton');
        this.season = requireNode(this.top, 'SeasonBar');
        this.levelNumber = requireNode(this.season, 'LevelNumber').getComponent(Label)!;
        this.levelTitle = requireNode(this.season, 'LevelTitle').getComponent(Label)!;
        this.boardHost = requireNode(this.content, 'MiddleContainer/BoardHost');
        this.sheepLabel = requireLabel(requireNode(this.bottom, 'SheepStatus'));
        this.goalLabel = requireLabel(requireNode(this.bottom, 'GoalStatus'));
        this.wolfLabel = requireLabel(requireNode(this.bottom, 'WolfStatus'));
        this.messageLabel = requireLabel(requireNode(this.bottom, 'MessageBar'));
    }
}
