import { Rect, Size, Sprite, SpriteFrame, tween, Vec3 } from 'cc';
import { bindButton } from '../UiFactory';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { ResultModalUI } from './ResultModalUI';

export type ResultAnimation = 'win' | 'wolf' | 'trap';

// The loss sheet stacks the crying sheep below the wolf, five rows per loop.
function playResult(sprite: Sprite, result: ResultAnimation): void {
    const texture = sprite.spriteFrame!.texture;
    const width = texture.width / 6;
    const height = texture.height / (result === 'win' ? 5 : 10);
    const firstRow = result === 'trap' ? 5 : 0;
    const frames = Array.from({ length: 30 }, (_, index) => {
        const frame = new SpriteFrame();
        frame.texture = texture;
        frame.packable = false;
        frame.originalSize = new Size(width, height);
        frame.rect = new Rect(index % 6 * width, (firstRow + Math.floor(index / 6)) * height, width, height);
        return frame;
    });
    let elapsed = 0;
    sprite.spriteFrame = frames[0];
    sprite.schedule((dt: number) => {
        elapsed = (elapsed + dt) % 1.5;
        sprite.spriteFrame = frames[Math.floor(elapsed * 20)];
    });
    sprite.node.once('node-destroyed', () => frames.forEach(frame => frame.destroy()));
}

export interface ResultModalActions {
    onHome(): void;
    onReplay(): void;
    onNext(): void;
}

export class ResultModalLogic extends UiLogicBase {
    public constructor(
        private readonly ui: ResultModalUI,
        private readonly actions: ResultModalActions,
    ) {
        super(UiLayerLevel.Pop);
    }

    public bind(showNext: boolean, result: ResultAnimation): void {
        playResult(this.ui.hero, result);
        this.ui.panel.setScale(0.85, 0.85, 1);
        tween(this.ui.panel).to(0.23, { scale: Vec3.ONE }, { easing: 'backOut' }).start();
        this.ui.nextButton.active = showNext;
        bindButton(this.ui.homeButton, () => this.actions.onHome());
        bindButton(this.ui.replayButton, () => this.actions.onReplay());
        if (showNext) bindButton(this.ui.nextButton, () => this.actions.onNext());
    }
}
