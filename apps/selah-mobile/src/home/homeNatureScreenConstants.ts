import { Platform } from "react-native";
import { getBundledNatureSettings } from "../api/fetchNatureSettings";
import { isMobileBundledOnly } from "../config/mobileBundledOnly";
import { resolveLocalizedField, toZhTwText } from "../i18n/site-copy";
import type { AppLocale } from "../i18n/config";
import { NATURE_SCENE_DISPLAY_TITLES } from "../nature/natureSceneDisplayTitles";
import { HOME_SCENE_THUMB_LABEL_H, HOME_SCENE_THUMB_SIZE, HOME_SCENE_THUMB_SLOT_PAD } from "./HomeSceneThumb";
import { SHELL_TAB_BAR_ICON } from "../shell/shellChromeIcons";
import {
  AMBIENT_CHIP_HEIGHT,
  AMBIENT_CHIP_WIDTH,
  AMBIENT_ICON_GAP,
  AMBIENT_ICON_SIZE,
  AMBIENT_LABEL_LINE_H,
  HOME_AMBIENT_CHIP_INSET,
  HOME_BOTTOM_ICON_ROW_GAP,
  HOME_SCENE_STRIP_EDGE_PAD,
  HOME_SCENE_STRIP_LANDSCAPE_EDGE_PAD,
  HOME_SCENE_THUMB_LANDSCAPE_SLOT_PAD,
} from "./homeNatureLayoutMetrics";

export {
  AMBIENT_CHIP_HEIGHT,
  AMBIENT_CHIP_WIDTH,
  AMBIENT_ICON_GAP,
  AMBIENT_ICON_SIZE,
  AMBIENT_LABEL_LINE_H,
  HOME_AMBIENT_CHIP_INSET,
  HOME_SCENE_STRIP_EDGE_PAD,
  HOME_SCENE_STRIP_LANDSCAPE_EDGE_PAD,
  HOME_SCENE_THUMB_LANDSCAPE_SLOT_PAD,
};

export const bundledOnBoot = getBundledNatureSettings();
/**
 * Android 首启优先用安装包内场景顶住首屏，再异步补远端内容。
 * 这样开发包在真机上也能更接近“打开就能看见内容”的体感。
 */
export const bootWithBundled =
  isMobileBundledOnly() || ((Platform.OS === "android" || !__DEV__) && bundledOnBoot.videos.length > 0);

/** 首页控件改由点空白切换显隐，不再用空闲计时。 */
export const HOME_VOICE_NEXT_DELAY_MS = 5000;
export const HOME_VOICE_REFERENCE_DELAY_MS = 1000;
export const HOME_VOICE_TEXT_APPEAR_DELAY_MS = 2000;
/** 场景首页 bottomBand：paddingTop + 环境音 + 场景条（不含 Tab 栏与安全区底） */
export const HOME_NATURE_BOTTOM_BAND_PAD_TOP = 12;
export const HOME_NATURE_BOTTOM_BAND_AMBIENT_H = HOME_BOTTOM_ICON_ROW_GAP + AMBIENT_CHIP_HEIGHT;
export const HOME_NATURE_BOTTOM_BAND_SCENE_ROW_PAD = 6;
export const HOME_NATURE_BOTTOM_CHROME_H =
  HOME_NATURE_BOTTOM_BAND_PAD_TOP +
  HOME_NATURE_BOTTOM_BAND_AMBIENT_H +
  (HOME_SCENE_THUMB_SIZE + HOME_SCENE_THUMB_SLOT_PAD * 2 + HOME_SCENE_THUMB_LABEL_H) +
  HOME_NATURE_BOTTOM_BAND_SCENE_ROW_PAD;
/** 横屏底栏高度（缩略图槽位更贴底；控件排列与竖屏一致） */
export const HOME_NATURE_BOTTOM_CHROME_H_LANDSCAPE =
  HOME_NATURE_BOTTOM_BAND_PAD_TOP +
  HOME_NATURE_BOTTOM_BAND_AMBIENT_H +
  (HOME_SCENE_THUMB_SIZE + HOME_SCENE_THUMB_LANDSCAPE_SLOT_PAD * 2 + HOME_SCENE_THUMB_LABEL_H);
/** @deprecated 使用 HOME_NATURE_BOTTOM_CHROME_H */
export const HOME_SCENE_STRIP_BAND_H = HOME_NATURE_BOTTOM_CHROME_H;
export const SCENE_LOOP_ALL_ID = "__askbible_all_scene_loop__";
export const SCENE_LOOP_SWITCH_MS = 30 * 60 * 1000;

export function ambientStripContentWidth(
  count: number,
  edgePad = HOME_SCENE_STRIP_EDGE_PAD,
  leftPad = edgePad,
): number {
  if (count <= 0) return leftPad + edgePad;
  return (
    count * AMBIENT_CHIP_WIDTH +
    Math.max(0, count - 1) * AMBIENT_ICON_GAP +
    leftPad +
    edgePad
  );
}

/** 将第 index 个环境音图标滚入视口中央（与场景条 scrollX 同一套算法）。 */
export function ambientStripScrollX(
  index: number,
  viewportWidth: number,
  count: number,
  edgePad = HOME_SCENE_STRIP_EDGE_PAD,
  leftPad = edgePad,
): number {
  if (count <= 0 || viewportWidth < 1 || index < 0) return 0;
  const contentW = ambientStripContentWidth(count, edgePad, leftPad);
  const x = leftPad + index * (AMBIENT_CHIP_WIDTH + AMBIENT_ICON_GAP);
  const maxScroll = Math.max(0, contentW - viewportWidth);
  const centered = x - (viewportWidth - AMBIENT_CHIP_WIDTH) / 2;
  return Math.max(0, Math.min(maxScroll, centered));
}

export function displayTitle(raw: unknown, sceneId: string | undefined, locale: AppLocale): string {
  const mapped = sceneId ? NATURE_SCENE_DISPLAY_TITLES[sceneId] : undefined;
  if (mapped) {
    if (locale === "en") return mapped.en;
    return locale === "zh-TW" ? toZhTwText(mapped.zh) : mapped.zh;
  }
  if (raw == null) return "";
  if (typeof raw === "string") {
    const text = raw.trim();
    return locale === "zh-TW" ? toZhTwText(text) : text;
  }
  if (typeof raw === "object" && raw !== null && ("zh-CN" in (raw as object) || "en" in (raw as object))) {
    return resolveLocalizedField(raw as { "zh-CN"?: string; en?: string }, locale);
  }
  return "";
}

export function ambientIconColor(_selected: boolean, enabled: boolean): string {
  if (!enabled) return "#8A8A8A";
  return SHELL_TAB_BAR_ICON;
}
