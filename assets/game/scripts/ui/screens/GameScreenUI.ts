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
}
