import { UiLayerLevel } from './UiLayerLevel';

/**
 * 所有界面/弹窗逻辑类的基类。
 * 通过 layer 声明所属 UI 层级，供分层挂载与遮罩顺序使用。
 */
export abstract class UiLogicBase {
    public readonly layer: UiLayerLevel;

    protected constructor(layer: UiLayerLevel) {
        this.layer = layer;
    }
}
