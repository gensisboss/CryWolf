import { Label, Node } from 'cc';
import { contentRoot, requireLabel, requireNode } from '../core/UiBinding';

export class MainScreenUI {
    public readonly root: Node;
    public readonly content: Node;
    public readonly startButton: Node;
    public readonly editorButton: Node;
    public readonly progress: Label;
    public readonly startLabel: Label;
    public readonly soundButton: Node;

    public constructor(screenRoot: Node) {
        this.root = screenRoot;
        this.content = contentRoot(screenRoot);
        this.startButton = requireNode(this.content, 'BottomContainer/StartButton');
        this.editorButton = requireNode(this.content, 'BottomContainer/EditorButton');
        this.progress = requireLabel(requireNode(this.content, 'BottomContainer/Progress'));
        this.startLabel = requireLabel(this.startButton);
        this.soundButton = requireNode(this.content, 'TopContainer/SoundButton');
    }
}
