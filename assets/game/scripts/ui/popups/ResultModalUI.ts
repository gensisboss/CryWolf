import { Label, Node, Sprite } from 'cc';
import { contentRoot, requireNode } from '../core/UiBinding';

export class ResultModalUI {
    public readonly root: Node;
    public readonly content: Node;
    public readonly panel: Node;
    public readonly hero: Sprite;
    public readonly title: Label;
    public readonly homeButton: Node;
    public readonly replayButton: Node;
    public readonly nextButton: Node;

    public constructor(popupRoot: Node) {
        this.root = popupRoot;
        this.content = contentRoot(popupRoot);
        this.panel = requireNode(this.content, 'ModalPanel');
        this.hero = requireNode(this.panel, 'ModalHero').getComponent(Sprite)!;
        this.title = requireNode(this.panel, 'ModalTitle').getComponent(Label)!;
        const layout = requireNode(this.panel, 'ModalLayout');
        this.homeButton = requireNode(layout, 'ModalHome');
        this.replayButton = requireNode(layout, 'ModalReplay');
        this.nextButton = requireNode(layout, 'ModalNext');
    }
}
