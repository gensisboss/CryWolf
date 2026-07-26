import { Label, Node } from 'cc';
import { contentRoot, requireNode } from '../core/UiBinding';

export class GuideScreenUI {
    public readonly root: Node;
    public readonly content: Node;
    public readonly spotlight: Node;
    public readonly guideText: Label;

    public constructor(screenRoot: Node) {
        this.root = screenRoot;
        this.content = contentRoot(screenRoot);
        this.spotlight = requireNode(this.content, 'MiddleContainer/Spotlight');
        this.guideText = requireNode(this.content, 'BottomContainer/GuideText').getComponent(Label)!;
    }
}
