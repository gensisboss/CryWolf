import { UITransform } from 'cc';
import { bindButton } from '../UiFactory';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { ResultModalUI } from './ResultModalUI';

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

    public bind(title: string, showNext: boolean): void {
        this.ui.title.string = title;
        this.ui.nextButton.active = showNext;
        bindButton(this.ui.homeButton, () => this.actions.onHome());
        bindButton(this.ui.replayButton, () => this.actions.onReplay());
        if (showNext) bindButton(this.ui.nextButton, () => this.actions.onNext());
    }
}
