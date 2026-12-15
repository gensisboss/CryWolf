import { bindButton } from '../UiFactory';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { MainScreenUI } from './MainScreenUI';
import { SoundManager } from '../SoundManager';

export interface MainScreenActions {
    onStart(): void;
    onOpenEditor(): void;
}

export class MainScreenLogic extends UiLogicBase {
    private pendingStart = false;
    private loaded = false;

    public constructor(
        private readonly ui: MainScreenUI,
        private readonly actions: MainScreenActions,
    ) {
        super(UiLayerLevel.View);
    }

    public bind(sounds: SoundManager, completed: number, total?: number): void {
        sounds.bindToggle(this.ui.soundButton);
        bindButton(this.ui.startButton, () => {
            if (this.loaded) return this.actions.onStart();
            this.pendingStart = true;
            this.ui.startLabel.string = '正在进入…';
        });
        this.ui.editorButton.active = false;
        if (total !== undefined) this.ready(completed, total);
        else {
            this.ui.progress.string = completed ? `已通关  ${completed} 关` : '';
            this.ui.startLabel.string = completed ? '继续游戏' : '开始护送';
        }
    }

    public setStatus(message: string): void {
        this.ui.progress.string = message;
    }

    public ready(completed: number, total: number): void {
        this.loaded = true;
        this.ui.editorButton.active = total > 0 && completed >= total;
        if (this.ui.editorButton.active) bindButton(this.ui.editorButton, () => this.actions.onOpenEditor());
        this.ui.progress.string = `已通关  ${completed} / ${total}`;
        this.ui.startLabel.string = completed === 0 ? '开始护送' : completed === total ? '重温终章' : `继续第 ${completed + 1} 关`;
        if (this.pendingStart) {
            this.pendingStart = false;
            this.actions.onStart();
        }
    }
}
