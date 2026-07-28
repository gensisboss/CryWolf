import { _decorator, Button } from 'cc';

const { ccclass, property } = _decorator;

export type UIButtonClickSoundPlayer = (volume: number) => void;

@ccclass('UIButton')
export class UIButton extends Button {
    private static clickSoundPlayer: UIButtonClickSoundPlayer | null = null;

    @property
    public clickSoundEnabled = true;

    @property({ min: 0, max: 1, slide: true, step: 0.01 })
    public clickVolume = 0.75;

    public static setClickSoundPlayer(player: UIButtonClickSoundPlayer | null): void {
        UIButton.clickSoundPlayer = player;
    }

    public onEnable(): void {
        super.onEnable();
        this.node.on(Button.EventType.CLICK, this.handleClick, this);
    }

    public onDisable(): void {
        this.node.off(Button.EventType.CLICK, this.handleClick, this);
        super.onDisable();
    }

    private handleClick(): void {
        if (!this.clickSoundEnabled || !this.interactable) return;
        UIButton.clickSoundPlayer?.(this.clickVolume);
    }
}
