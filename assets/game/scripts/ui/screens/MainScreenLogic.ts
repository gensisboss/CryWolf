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
    private pending: keyof MainScreenActions | null = null;
    private loaded = false;

    public constructor(
        private readonly ui: MainScreenUI,
        private readonly actions: MainScreenActions,
    ) {
        super(UiLayerLevel.View);
    }

    public bind(sounds: SoundManager, completed: number, total?: number): void {
        sounds.bindToggle(this.ui.soundButton);
        bindButton(this.ui.startButton, () => this.request('onStart'));
        bindButton(this.ui.editorButton, () => this.request('onOpenEditor'));
        if (total !== undefined) this.ready(completed, total);
        else {
            this.ui.progress.string = completed ? `已通关  ${completed} 关` : '';
            this.ui.startLabel.string = completed ? '继续游戏' : '开始护送';
        }
    }

    private request(action: keyof MainScreenActions): void {
        if (this.loaded) return this.actions[action]();
        if (this.pending) return;
        this.pending = action;
        if (action === 'onStart') this.ui.startLabel.string = '正在进入…';
        else this.ui.progress.string = '正在打开编辑器…';
    }

    public ready(completed: number, total: number): void {
        this.loaded = true;
        this.ui.progress.string = `已通关  ${completed} / ${total}`;
        this.ui.startLabel.string = completed === 0 ? '开始护送' : completed === total ? '重温终章' : `继续第 ${completed + 1} 关`;
        const action = this.pending;
        this.pending = null;
        if (action) this.actions[action]();
    }
}
