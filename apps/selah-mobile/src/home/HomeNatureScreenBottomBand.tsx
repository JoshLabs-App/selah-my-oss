import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { NatureAmbientSceneSlotId } from "../nature/ambientSceneSlots";
import { BUNDLED_AMBIENT_SCENE_AUDIO } from "../nature/bundledAmbientSceneAudio";
import { toAbsoluteUrl } from "../config/askbibleBaseUrl";
import { resolveUiText, toZhTwText } from "../i18n/site-copy";
import type { AppLocale } from "../i18n/config";
import { resolveNaturePosterPlaybackModule, resolveNaturePosterPlaybackUri } from "../media/bundledNatureMedia";
import { EdgeFadeHorizontalScrollView } from "../ui/EdgeFadeHorizontalScrollView";
import { ShellSwipeExclude, useShellSwipeExcludeHandlers } from "../shell/ShellSwipeExclude";
import type { NatureVideoEntry } from "../types/nature";
import {
  AMBIENT_ICON_SIZE,
  HOME_AMBIENT_CHIP_INSET,
  HOME_SCENE_STRIP_EDGE_PAD,
  HOME_SCENE_STRIP_LANDSCAPE_EDGE_PAD,
  HOME_SCENE_THUMB_LANDSCAPE_SLOT_PAD,
  SCENE_LOOP_ALL_ID,
  ambientIconColor,
  ambientStripContentWidth,
  ambientStripScrollX,
  displayTitle,
} from "./homeNatureScreenConstants";
import {
  HOME_SCENE_THUMB_SLOT_WIDTH,
  HOME_SCENE_THUMB_WIDTH,
  homeSceneStripContentWidth,
  HomeSceneThumb,
} from "./HomeSceneThumb";
import { homeNatureScreenStyles as styles } from "./homeNatureScreenStyles";
import { NATURE_AMBIENT_SCENE_SLOTS } from "./useHomeNatureScreenLoad";

type Props = {
  locale: AppLocale;
  baseUrl: string;
  landscapeLayout?: boolean;
  sceneStripBottomPad: number;
  activeAmbientSlotId: NatureAmbientSceneSlotId | "";
  toggleAmbientSlot: (slotId: NatureAmbientSceneSlotId) => void;
  ambientStripViewportWidth: number;
  onAmbientStripLayout: (width: number) => void;
  sceneScrollRef: React.RefObject<ScrollView | null>;
  sceneList: NatureVideoEntry[];
  sceneStripViewportWidth: number;
  onSceneStripLayout: (width: number) => void;
  loopAllScenesEnabled: boolean;
  sceneId: string;
  enableLoopAllScenes: () => void;
  selectScene: (id: string, opts?: { keepLoopMode?: boolean; source?: "user" | "auto" }) => void;
};

export function HomeNatureScreenBottomBand({
  locale,
  baseUrl,
  landscapeLayout = false,
  sceneStripBottomPad,
  activeAmbientSlotId,
  toggleAmbientSlot,
  ambientStripViewportWidth,
  onAmbientStripLayout,
  sceneScrollRef,
  sceneList,
  sceneStripViewportWidth,
  onSceneStripLayout,
  loopAllScenesEnabled,
  sceneId,
  enableLoopAllScenes,
  selectScene,
}: Props) {
  const sceneStripSwipeExclude = useShellSwipeExcludeHandlers();
  const ambientScrollRef = useRef<ScrollView>(null);
  const sceneEdgePad = landscapeLayout ? HOME_SCENE_STRIP_LANDSCAPE_EDGE_PAD : HOME_SCENE_STRIP_EDGE_PAD;
  const ambientLeftPad = sceneEdgePad - HOME_AMBIENT_CHIP_INSET;
  const sceneLeftPad =
    sceneEdgePad - (HOME_SCENE_THUMB_SLOT_WIDTH - HOME_SCENE_THUMB_WIDTH) / 2;
  const thumbSlotPad = landscapeLayout ? HOME_SCENE_THUMB_LANDSCAPE_SLOT_PAD : undefined;

  useEffect(() => {
    if (!activeAmbientSlotId) return;
    const idx = NATURE_AMBIENT_SCENE_SLOTS.findIndex((slot) => slot.id === activeAmbientSlotId);
    if (idx < 0 || ambientStripViewportWidth < 1) return;
    ambientScrollRef.current?.scrollTo({
      x: ambientStripScrollX(
        idx,
        ambientStripViewportWidth,
        NATURE_AMBIENT_SCENE_SLOTS.length,
        sceneEdgePad,
        ambientLeftPad,
      ),
      animated: true,
    });
  }, [activeAmbientSlotId, ambientStripViewportWidth, sceneEdgePad, ambientLeftPad]);

  const renderSceneThumb = (item: NatureVideoEntry) => {
    const selected = !loopAllScenesEnabled && item.id === sceneId;
    const thumbModule = resolveNaturePosterPlaybackModule(item.id);
    const posterRel = (item.previewFrameSrc || item.thumbSrc)?.trim() ?? "";
    const thumbRemote = posterRel ? toAbsoluteUrl(baseUrl, posterRel) : "";
    const thumbUri = resolveNaturePosterPlaybackUri(item.id, thumbRemote) || thumbRemote;
    const onPick = () => selectScene(item.id);
    return (
      <HomeSceneThumb
        key={item.id}
        selected={selected}
        thumbModule={thumbModule}
        thumbUri={thumbUri}
        fallbackLabel={displayTitle(item.title, item.id, locale)}
        onPress={onPick}
        slotPad={thumbSlotPad}
      />
    );
  };

  return (
    <View
      style={[
        styles.bottomBand,
        landscapeLayout && styles.bottomBandLandscape,
        { paddingBottom: sceneStripBottomPad },
      ]}
      pointerEvents="box-none"
    >
      <ShellSwipeExclude style={styles.ambientScrollWrap}>
        <ScrollView
          ref={ambientScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          alwaysBounceHorizontal
          directionalLockEnabled
          nestedScrollEnabled
          contentContainerStyle={[
            styles.ambientRow,
            {
              minWidth: Math.max(
                ambientStripContentWidth(
                  NATURE_AMBIENT_SCENE_SLOTS.length,
                  sceneEdgePad,
                  ambientLeftPad,
                ),
                ambientStripViewportWidth,
              ),
              paddingLeft: ambientLeftPad,
              paddingRight: sceneEdgePad,
            },
          ]}
          style={styles.ambientScroll}
          onLayout={(e) => {
            const w = Math.round(e.nativeEvent.layout.width);
            if (w > 0) onAmbientStripLayout(w);
          }}
        >
          {NATURE_AMBIENT_SCENE_SLOTS.map((slot) => {
            const enabled = typeof BUNDLED_AMBIENT_SCENE_AUDIO[slot.id] === "number";
            const selected = activeAmbientSlotId === slot.id;
            const label = locale === "en" ? slot.labelEn : locale === "zh-TW" ? toZhTwText(slot.label) : slot.label;
            const canPress = enabled || selected;
            return (
              <Pressable
                key={slot.id}
                onPress={() => {
                  if (!canPress) return;
                  toggleAmbientSlot(slot.id);
                }}
                style={({ pressed }) => [
                  styles.ambientChip,
                  selected && styles.ambientChipSelected,
                  pressed && canPress ? styles.ambientChipPressed : null,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: !canPress }}
                accessibilityLabel={
                  canPress
                    ? `${label}${selected ? resolveUiText(locale, "（已选中）", " (selected)") : ""}`
                    : `${label}${resolveUiText(locale, "（未上传）", " (not uploaded)")}`
                }
              >
                <MaterialCommunityIcons
                  name={slot.icon as keyof typeof MaterialCommunityIcons.glyphMap}
                  size={AMBIENT_ICON_SIZE}
                  color={ambientIconColor(selected, enabled)}
                  style={selected ? styles.ambientIconSelectedGlow : undefined}
                />
                <Text
                  style={[
                    styles.ambientChipLabel,
                    { color: ambientIconColor(selected, enabled) },
                  ]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </ShellSwipeExclude>
      <ShellSwipeExclude style={styles.sceneList}>
        <EdgeFadeHorizontalScrollView
          ref={sceneScrollRef}
          showsHorizontalScrollIndicator={false}
          alwaysBounceHorizontal
          directionalLockEnabled
          nestedScrollEnabled
          fadeLeftPx={0}
          fadeRightPx={sceneEdgePad}
          fallbackScrimColor="rgba(0,0,0,0.5)"
          onTouchStart={sceneStripSwipeExclude.onTouchStart}
          onScrollBeginDrag={sceneStripSwipeExclude.onScrollBeginDrag}
          contentContainerStyle={[
            styles.sceneRow,
            landscapeLayout && styles.sceneRowLandscape,
            sceneList.length > 0
              ? {
                  minWidth: Math.max(
                    homeSceneStripContentWidth(sceneList.length + 1) + sceneLeftPad + sceneEdgePad,
                    sceneStripViewportWidth,
                  ),
                  paddingLeft: sceneLeftPad,
                  paddingRight: sceneEdgePad,
                }
              : { paddingLeft: sceneLeftPad, paddingRight: sceneEdgePad },
          ]}
          style={styles.sceneListScroll}
          onLayout={(e) => {
            const w = Math.round(e.nativeEvent.layout.width);
            if (w > 0) onSceneStripLayout(w);
          }}
        >
          {sceneList.map(renderSceneThumb)}
          <HomeSceneThumb
            key={SCENE_LOOP_ALL_ID}
            selected={loopAllScenesEnabled}
            thumbModule={null}
            fallbackLabel="∞"
            caption={resolveUiText(locale, "全部", "All")}
            slotPad={thumbSlotPad}
            onPress={() => {
              enableLoopAllScenes();
              if (!sceneId && sceneList.length > 0) {
                const firstId = sceneList[0]?.id;
                if (firstId) selectScene(firstId, { keepLoopMode: true });
              }
            }}
          />
        </EdgeFadeHorizontalScrollView>
      </ShellSwipeExclude>
    </View>
  );
}
