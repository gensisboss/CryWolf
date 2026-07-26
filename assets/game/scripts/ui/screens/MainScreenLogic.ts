import { bindButton } from '../UiFactory';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { MainScreenUI } from './MainScreenUI';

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

    public bind(): void {
        bindButton(this.ui.startButton, () => this.actions.onStart());
        bindButton(this.ui.editorButton, () => this.actions.onOpenEditor());
    }
}
