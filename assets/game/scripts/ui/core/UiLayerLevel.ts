/** UI 分层：数值越大越靠上。节点名与场景一致：View / Pop / Guide。 */
export enum UiLayerLevel {
    /** 一级全屏界面层 View：UIMain / UIGame / UIEditor */
    View = 1,
    /** 二级弹窗层 Pop：UIResultModal */
    Pop = 2,
    /** 三级引导层 Guide：UIGuide */
    Guide = 3,
}

export const UI_LAYER_ORDER: readonly UiLayerLevel[] = [
    UiLayerLevel.View,
    UiLayerLevel.Pop,
    UiLayerLevel.Guide,
];

export const UI_LAYER_NODE_NAMES: Record<UiLayerLevel, string> = {
    [UiLayerLevel.View]: 'View',
    [UiLayerLevel.Pop]: 'Pop',
    [UiLayerLevel.Guide]: 'Guide',
};
