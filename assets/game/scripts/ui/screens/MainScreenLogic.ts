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
    public constructor(
        private readonly ui: MainScreenUI,
        private readonly actions: MainScreenActions,
    ) {
        super(UiLayerLevel.View);
    }

    public bind(completed: number, total: number, sounds: SoundManager): void {
        this.ui.progress.string = `已通关  ${completed} / ${total}`;
        this.ui.startLabel.string = completed === 0 ? '开始护送' : completed === total ? '重温终章' : `继续第 ${completed + 1} 关`;
        sounds.bindToggle(this.ui.soundButton);
        bindButton(this.ui.startButton, () => this.actions.onStart());
        bindButton(this.ui.editorButton, () => this.actions.onOpenEditor());
    }
}
