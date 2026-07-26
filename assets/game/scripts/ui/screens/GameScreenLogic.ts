import { Button, UIOpacity, UITransform } from 'cc';
import { Direction, GameState } from '../../domain/GameTypes';
import { AssetCatalog } from '../../presentation/AssetCatalog';
import { BoardView } from '../../presentation/BoardView';
import { BoardItemFactory } from '../items/BoardItemFactory';
import { bindButton } from '../UiFactory';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { GameScreenUI } from './GameScreenUI';

export interface GameScreenActions {
    onHome(): void;
    onReplay(): void;
    onPrevious(): void;
    onNext(): void;
    onUndo(): void;
    onSwipe(direction: Direction): void;
}

export class GameScreenLogic extends UiLogicBase {
    public board: BoardView | null = null;

    public constructor(
        private readonly ui: GameScreenUI,
        private readonly assets: AssetCatalog,
        private readonly items: BoardItemFactory,
        private readonly actions: GameScreenActions,
    ) {
        super(UiLayerLevel.View);
    }

    public bind(options: {
        progressTracking: boolean;
        levelNumberText: string;
        levelTitle: string;
        state: GameState;
    }): void {
        this.ui.settingButton.active = false;
        this.ui.previousButton.active = options.progressTracking;
        this.ui.nextButton.active = options.progressTracking;
        this.ui.undoButton.active = !options.progressTracking;
        this.ui.levelNumber.string = options.levelNumberText;
        this.ui.levelTitle.string = options.levelTitle;

        bindButton(this.ui.homeButton, () => this.actions.onHome());
        bindButton(this.ui.replayButton, () => this.actions.onReplay());
        if (options.progressTracking) {
            bindButton(this.ui.previousButton, () => this.actions.onPrevious());
            bindButton(this.ui.nextButton, () => this.actions.onNext());
        } else {
            bindButton(this.ui.undoButton, () => this.actions.onUndo());
        }

        this.disposeBoard();
        const boardSize = this.ui.boardHost.getComponent(UITransform)!;
        this.ui.boardHost.removeAllChildren();
        this.board = new BoardView(this.ui.boardHost, this.assets, this.items, {
            width: boardSize.width,
            height: boardSize.height,
            onSwipe: (direction) => this.actions.onSwipe(direction),
        });
        this.board.render(options.state);
        this.updateHud(options.state);
    }

    public dispose(): void {
        this.disposeBoard();
    }

    private disposeBoard(): void {
        this.board?.dispose();
        this.board = null;
    }

    public updateHud(state: GameState): void {
        this.ui.sheepLabel.string = `小羊\n${state.sheep.length}`;
        this.ui.wolfLabel.string = `野狼\n${state.wolves.length}`;
        this.ui.goalLabel.string = `目标\n${state.escapedSheep}/${state.goal}`;
    }

    public setMessage(text: string): void {
        this.ui.messageLabel.string = text;
    }

    public updateUndoButton(enabled: boolean): void {
        const button = this.ui.undoButton.getComponent(Button);
        if (button) button.interactable = enabled;
        const opacity = this.ui.undoButton.getComponent(UIOpacity) ?? this.ui.undoButton.addComponent(UIOpacity);
        opacity.opacity = enabled ? 255 : 115;
    }
}
