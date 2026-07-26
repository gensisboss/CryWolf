import { Label, Node } from 'cc';
import { contentRoot, requireLabel, requireNode } from '../core/UiBinding';

export class EditorScreenUI {
    public readonly root: Node;
    public readonly content: Node;
    public readonly top: Node;
    public readonly bottom: Node;
    public readonly homeButton: Node;
    public readonly goalValue: Label;
    public readonly rowsValue: Label;
    public readonly colsValue: Label;
    public readonly boardHost: Node;
    public readonly editorTabs: Node;
    public readonly palette: Node;
    public readonly editorMessage: Label;

    public constructor(screenRoot: Node) {
        this.root = screenRoot;
        this.content = contentRoot(screenRoot);
        this.top = requireNode(this.content, 'TopContainer');
        this.bottom = requireNode(this.content, 'BottomContainer');
        this.homeButton = requireNode(this.top, 'HomeButton');
        this.goalValue = requireNode(this.top, 'GoalValue').getComponent(Label)!;
        this.rowsValue = requireNode(this.top, 'RowsValue').getComponent(Label)!;
        this.colsValue = requireNode(this.top, 'ColsValue').getComponent(Label)!;
        this.boardHost = requireNode(this.content, 'MiddleContainer/BoardHost');
        this.editorTabs = requireNode(this.bottom, 'EditorTabs');
        this.palette = requireNode(this.bottom, 'Palette');
        this.editorMessage = requireLabel(requireNode(this.bottom, 'EditorMessage'));
    }
}
