/** 首页布局尺寸：无副作用，供 StyleSheet 与高度计算共用，避免 Fast Refresh 半更新 ReferenceError。 */

export const HOME_SCENE_STRIP_EDGE_PAD = 16;
/** 横屏沉浸：场景条/环境音条左右留白加大 */
export const HOME_SCENE_STRIP_LANDSCAPE_EDGE_PAD = 48;
/** 横屏沉浸：缩略图槽位上下留白缩小，场景条更贴底 */
export const HOME_SCENE_THUMB_LANDSCAPE_SLOT_PAD = 4;
export const AMBIENT_ICON_SIZE = 40;
/** 图标 + 底下文案槽宽（容纳「白噪音」「White Noise」等） */
export const AMBIENT_CHIP_WIDTH = 64;
/** 环境音图标在芯片内的左右留白（图标居中） */
export const HOME_AMBIENT_CHIP_INSET = (AMBIENT_CHIP_WIDTH - AMBIENT_ICON_SIZE) / 2;
/** 环境音图标下方文字行高（含 Android 字框，避免上下被裁） */
export const AMBIENT_LABEL_LINE_H = 20;
/** 环境音芯片总高：图标 + 文案 */
export const AMBIENT_CHIP_HEIGHT = AMBIENT_ICON_SIZE + AMBIENT_LABEL_LINE_H;
/** 环境音 / 快捷行共用：略拉开，减少误点相邻图标 */
export const AMBIENT_ICON_GAP = 16;
/** 底栏环境音与场景条之间的上下间距 */
export const HOME_BOTTOM_ICON_ROW_GAP = 22;
