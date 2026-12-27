import { useCallback, useEffect, useState } from "react";
import type { EdgeInsets } from "react-native-safe-area-context";
import { useShellSwipeAction } from "../shell/useShellSwipeAction";
import type { NatureSettingsV2 } from "../types/nature";
import { setHomeAutoHideChrome, setHomeLandscapeImmersive } from "./homeLandscapeImmersive";
import { SHELL_TAB_BAR_CLEARANCE } from "../shell/shellLayout";
import { useLandscapeNarrow } from "./useLandscapeNarrow";

type Args = {
  insets: EdgeInsets;
  hasVideoStage: boolean;
  loading: boolean;
  error: string | null;
  settingsOpen: boolean;
  showSceneLoader: boolean;
  sceneId: string;
  sceneList: NatureSettingsV2["videos"];
  selectScene: (id: string, opts?: { keepLoopMode?: boolean; source?: "user" | "auto" }) => void;
  enabled?: boolean;
};

export function useHomeNatureImmersive({
  insets,
  hasVideoStage,
  loading,
  error,
  settingsOpen,
  showSceneLoader,
  sceneId,
  sceneList,
  selectScene,
  enabled = true,
}: Args) {
  const landscapeNarrow = useLandscapeNarrow();
  /** true = 藏控件（横屏即「只看经文」） */
  const [hideChrome, setHideChrome] = useState(landscapeNarrow);

  const showLandscapeVideo = landscapeNarrow && hasVideoStage;
  const canHideChromePortrait =
    enabled && hasVideoStage && !loading && !error && !settingsOpen && !showSceneLoader;

  /**
   * 横屏：默认藏控件只看经文（不依赖 loading / sceneLoader，避免先闪图标）。
   * 竖屏：保持原沉浸条件。
   */
  const showAutoImmersive = landscapeNarrow
    ? hideChrome && enabled && !error && !settingsOpen
    : hideChrome && canHideChromePortrait;

  useEffect(() => {
    if (!enabled) return;
    setHomeLandscapeImmersive(showLandscapeVideo);
    return () => setHomeLandscapeImmersive(false);
  }, [enabled, showLandscapeVideo]);

  /** 进入横屏：强制先经文；回竖屏：恢复控件可见。 */
  useEffect(() => {
    if (!enabled) return;
    setHideChrome(landscapeNarrow);
  }, [enabled, landscapeNarrow]);

  useEffect(() => {
    if (!enabled) return;
    setHomeAutoHideChrome(showAutoImmersive);
    return () => setHomeAutoHideChrome(false);
  }, [enabled, showAutoImmersive]);

  useEffect(() => {
    if (settingsOpen || loading || error || showSceneLoader) {
      if (!landscapeNarrow) {
        setHideChrome(false);
      }
    }
  }, [settingsOpen, loading, error, showSceneLoader, landscapeNarrow]);

  /** 点空白：横屏 经文 ↔ 控件；竖屏 显隐控件。 */
  const toggleHomeChrome = useCallback(() => {
    if (landscapeNarrow) {
      if (!enabled || Boolean(error) || settingsOpen) return;
      setHideChrome((prev) => !prev);
      return;
    }
    if (!canHideChromePortrait && !hideChrome) return;
    setHideChrome((prev) => !prev);
  }, [landscapeNarrow, enabled, error, settingsOpen, canHideChromePortrait, hideChrome]);

  const onSceneSwipe = useCallback(
    (direction: "left" | "right") => {
      if (sceneList.length < 2) return;
      const idx = sceneList.findIndex((v) => v.id === sceneId);
      if (idx < 0) return;
      const nextIdx = idx + (direction === "left" ? -1 : 1);
      if (nextIdx < 0 || nextIdx >= sceneList.length) return;
      selectScene(sceneList[nextIdx]!.id);
    },
    [sceneList, sceneId, selectScene],
  );

  useShellSwipeAction(enabled && !showAutoImmersive && !loading && !error && sceneList.length > 1, onSceneSwipe);

  return {
    showLandscapeVideo,
    showAutoImmersive,
    toggleHomeChrome,
    /** 横屏沉浸时底栏隐藏，场景条仅留安全区；竖屏仍避让浮层 Tab */
    bottomNavSlot: showLandscapeVideo
      ? Math.max(insets.bottom, 2)
      : SHELL_TAB_BAR_CLEARANCE + insets.bottom,
  };
}
