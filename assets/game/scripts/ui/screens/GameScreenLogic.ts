import { Button, Mask, UIOpacity, UITransform } from 'cc';
import { Direction, GameState } from '../../domain/GameTypes';
import { AssetCatalog } from '../../presentation/AssetCatalog';
import { BoardView, MAX_VISIBLE_CELLS } from '../../presentation/BoardView';
import { BoardItemFactory } from '../items/BoardItemFactory';
import { bindButton, createUiNode } from '../UiFactory';
import { UiLayerLevel } from '../core/UiLayerLevel';
import { UiLogicBase } from '../core/UiLogicBase';
import { GameScreenUI } from './GameScreenUI';
import { SoundManager } from '../SoundManager';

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
        sounds: SoundManager;
        moves: number;
    }): void {
        options.sounds.bindToggle(this.ui.settingButton);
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
        let surface = this.ui.boardHost;
        if (Math.max(options.state.rows, options.state.cols) > MAX_VISIBLE_CELLS) {
            surface = createUiNode(this.ui.boardHost, 'BoardViewport', boardSize.width, boardSize.height);
            surface.addComponent(Mask);
        }
        this.board = new BoardView(surface, this.assets, this.items, {
            width: boardSize.width,
            height: boardSize.height,
            onSwipe: (direction) => this.actions.onSwipe(direction),
        });
        this.board.render(options.state);
        this.updateHud(options.state, options.moves);
    }

    public layout(width: number, height: number): void {
        this.ui.layout(width, height);
    }

    public dispose(): void {
        this.disposeBoard();
    }

    private disposeBoard(): void {
        this.board?.dispose();
        this.board = null;
    }

    public updateHud(state: GameState, moves: number): void {
        this.ui.moves.string = `${moves} 步`;
        this.ui.sheepLabel.string = `小羊\n${state.sheep.length}`;
        this.ui.wolfLabel.string = `野狼\n${state.wolves.length}`;
        this.ui.goalLabel.string = `到家\n${state.escapedSheep}/${state.goal}`;
        this.setMessage(state.sheep.length + state.escapedSheep < state.goal ? '小羊数量不足，请重试' : '');
    }

    public setMessage(text: string): void {
        this.ui.message.string = text;
    }

    public updateUndoButton(enabled: boolean): void {
        const button = this.ui.undoButton.getComponent(Button);
        if (button) button.interactable = enabled;
        const opacity = this.ui.undoButton.getComponent(UIOpacity) ?? this.ui.undoButton.addComponent(UIOpacity);
        opacity.opacity = enabled ? 255 : 115;
    }
}
