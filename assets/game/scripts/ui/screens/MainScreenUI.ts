import { Node } from 'cc';
import { contentRoot, requireNode } from '../core/UiBinding';

export class MainScreenUI {
    public readonly root: Node;
    public readonly content: Node;
    public readonly startButton: Node;
    public readonly editorButton: Node;

    public constructor(screenRoot: Node) {
        this.root = screenRoot;
        this.content = contentRoot(screenRoot);
        this.startButton = requireNode(this.content, 'BottomContainer/StartButton');
        this.editorButton = requireNode(this.content, 'BottomContainer/EditorButton');
    }
}
