import { Node, Sprite, UIOpacity } from 'cc';
import { requireNode } from '../core/UiBinding';

/** Binds nodes on a board item prefab (Icon sprite). */
export class BoardItemUI {
    public readonly root: Node;
    public readonly icon: Node;
    public readonly sprite: Sprite;

    public constructor(root: Node) {
        this.root = root;
        this.icon = root.getChildByName('Icon') ?? requireNode(root, 'Icon');
        const sprite = this.icon.getComponent(Sprite);
        if (!sprite) throw new Error(`Board item ${root.name} is missing Icon Sprite`);
        this.sprite = sprite;
        if (!this.root.getComponent(UIOpacity)) this.root.addComponent(UIOpacity);
    }
}
