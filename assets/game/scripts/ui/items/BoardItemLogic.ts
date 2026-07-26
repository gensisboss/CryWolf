import { Sprite, SpriteFrame, UIOpacity, UITransform, Vec3 } from 'cc';
import { BoardItemUI } from './BoardItemUI';

/** Applies runtime look for a board item from level entity data. */
export class BoardItemLogic {
    public constructor(private readonly ui: BoardItemUI) {}

    public apply(frame: SpriteFrame, width: number, height: number, x: number, y: number, name: string): void {
        this.ui.root.name = name;
        this.ui.root.setPosition(x, y, 0);
        this.ui.root.eulerAngles = new Vec3(0, 0, 0);
        this.ui.root.setScale(1, 1, 1);
        this.ui.sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        this.ui.sprite.spriteFrame = frame;
        this.ui.icon.getComponent(UITransform)?.setContentSize(width, height);
        this.ui.root.getComponent(UITransform)?.setContentSize(width, height);
        const opacity = this.ui.root.getComponent(UIOpacity)!;
        opacity.opacity = 255;
    }
}
