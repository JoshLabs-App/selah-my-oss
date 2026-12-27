import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ensureNatureSceneVideoReady,
} from "../media/natureSceneReadiness";
import { useShellFullBleedFrame } from "../shell/shellLayout";
import { CoverVideoPosterBackdrop } from "./CoverVideoPosterBackdrop";
import {
  getCoverVideoPosterOnly,
  hasCoverVideoPosterAsset,
  markCoverVideoSessionPosterOnly,
} from "./coverVideoPosterFallback";
import { resolveNatureHomePortraitCoverLayout } from "./natureHomePortraitCoverLayout";
import { NATURE_HOME_VIDEO_LANDSCAPE_ASPECT } from "./nature-home-portrait-pan";

import type { ResolveNatureCoverPlayback } from "./natureCoverPlayback";
import { useCoverVideoCrossfade } from "./useCoverVideoCrossfade";
import { AndroidCoverVideoSlot } from "./FullBleedCoverVideoSlots.android";
import {
  fullBleedCoverVideoStyles as styles,
  resolveLandscapeCoverLayerFrame,
  type FullBleedCoverVideoLayoutMode,
} from "./fullBleedCoverVideoShared";

export type { FullBleedCoverVideoLayoutMode } from "./fullBleedCoverVideoShared";

type Props = {
  sceneId: string;
  resolveScenePlayback: ResolveNatureCoverPlayback;
  posterUri?: string;
  posterModule?: number | null;
  /** Android: 模糊模式下直接用静帧，停用视频层 */
  forcePosterMode?: boolean;
  rate?: number;
  layoutMode?: FullBleedCoverVideoLayoutMode;
  nativeFullCover?: boolean;
  onSceneVideoReady?: (sceneId: string) => void;
  /** Tab 失焦时暂停解码，回到 Home 再续播 */
  playbackActive?: boolean;
  /** false：场景切换瞬时切，避免双路解码（省电 / 减发热） */
  crossfadeAnimated?: boolean;
};

/** Android：包内 mp4 + 双槽交叉淡入（expo-video；避免 expo-av Video 与 native-driver 动画黑屏） */
export function FullBleedCoverVideo({
  sceneId,
  resolveScenePlayback,
  posterUri,
  posterModule = null,
  forcePosterMode = false,
  rate = 1,
  layoutMode = "portrait-cover",
  onSceneVideoReady,
  playbackActive = true,
  crossfadeAnimated = true,
}: Props) {
  const trimmedScene = sceneId.trim();
  const trimmedPoster = posterUri?.trim() ?? "";
  const hasPoster = hasCoverVideoPosterAsset(posterModule, trimmedPoster);
  const screenFrame = useShellFullBleedFrame();
  const insets = useSafeAreaInsets();
  const { width: windowW, height: windowH } = useWindowDimensions();
  const winW = Math.max(windowW, screenFrame.width);
  const winH = Math.max(windowH, screenFrame.height) + Math.max(insets.bottom, 0);
  const landscapeCover = layoutMode === "landscape-cover";
  const [mediaAspect, setMediaAspect] = useState(NATURE_HOME_VIDEO_LANDSCAPE_ASPECT);
  const videoReadyRef = useRef(false);
  /** 本场景曾成功出帧；金句临时静帧结束后勿重开超时锁。 */
  const sceneEverReadyRef = useRef(false);
  const {
    slotAScene,
    slotBScene,
    slotAMounted,
    slotBMounted,
    opacityA,
    opacityB,
    onSlotAReady,
    onSlotBReady,
    allowInitialPoster,
  } = useCoverVideoCrossfade(trimmedScene, crossfadeAnimated && !landscapeCover);

  const portraitLayout = useMemo(
    () => (landscapeCover ? null : resolveNatureHomePortraitCoverLayout(winW, winH, mediaAspect)),
    [landscapeCover, winW, winH, mediaAspect],
  );
  const portraitMode = !landscapeCover;
  const layerFrame = useMemo(
    () =>
      portraitLayout
        ? portraitLayout
        : resolveLandscapeCoverLayerFrame(winW, winH),
    [portraitLayout, winH, winW],
  );
  const [showInitialPoster, setShowInitialPoster] = useState(
    () => hasPoster && allowInitialPoster,
  );

  const activatePosterFallback = useCallback(() => {
    if (!hasPoster || getCoverVideoPosterOnly()) return;
    markCoverVideoSessionPosterOnly();
    if (trimmedScene) onSceneVideoReady?.(trimmedScene);
  }, [hasPoster, onSceneVideoReady, trimmedScene]);

  const onNaturalAspect = useCallback((aspect: number) => {
    if (!Number.isFinite(aspect) || aspect <= 0) return;
    setMediaAspect((prev) => (Math.abs(prev - aspect) < 0.01 ? prev : aspect));
  }, []);

  useEffect(() => {
    if (!allowInitialPoster) setShowInitialPoster(false);
  }, [allowInitialPoster]);

  useEffect(() => {
    // 仅换场景时清 ready；金句朗读 forcePoster 勿清，否则恢复后超时会误锁整会话静帧。
    videoReadyRef.current = false;
    sceneEverReadyRef.current = false;
  }, [hasPoster, trimmedScene]);

  useEffect(() => {
    if (forcePosterMode || !trimmedScene) return;
    void ensureNatureSceneVideoReady(trimmedScene);
  }, [forcePosterMode, trimmedScene]);

  // 从偏好静帧切回视频：需要新的就绪窗口。金句临时静帧结束且本场景已出过帧：保持 ready。
  useEffect(() => {
    if (forcePosterMode) return;
    if (sceneEverReadyRef.current) {
      videoReadyRef.current = true;
      return;
    }
    videoReadyRef.current = false;
  }, [forcePosterMode]);

  const markSlotReady = (id: string) => {
    videoReadyRef.current = true;
    sceneEverReadyRef.current = true;
    setShowInitialPoster(false);
    if (id) onSceneVideoReady?.(id);
  };

  const onSlotAReadyOnce = () => {
    onSlotAReady();
    markSlotReady(slotAScene.trim());
  };

  const onSlotBReadyOnce = () => {
    onSlotBReady();
    markSlotReady(slotBScene.trim());
  };

  const handlePlaybackError = useCallback(() => {
    if (forcePosterMode) activatePosterFallback();
  }, [activatePosterFallback, forcePosterMode]);

  if (!trimmedScene) return null;

  // 直播：底海报 z0、视频 z1；模糊时再盖一层海报。勿把海报压在视频上。
  const videoPlaybackActive = playbackActive && !forcePosterMode;
  const showPosterOverlay = forcePosterMode;

  return (
    <View style={styles.stage} pointerEvents="none">
      {hasPoster ? (
        <CoverVideoPosterBackdrop
          posterModule={posterModule}
          posterUri={trimmedPoster || undefined}
          portraitLayout={layerFrame}
          viewportWidth={winW}
          viewportHeight={winH}
        />
      ) : null}
      <AndroidCoverVideoSlot
        slotKey="cover-a"
        sceneId={slotAScene}
        resolveScenePlayback={resolveScenePlayback}
        rate={rate}
        layerFrame={layerFrame}
        opacity={opacityA}
        portraitMode={portraitMode}
        onNaturalAspect={onNaturalAspect}
        onReady={onSlotAReadyOnce}
        onPlaybackError={handlePlaybackError}
        playbackActive={videoPlaybackActive}
        mounted={slotAMounted}
      />
      <AndroidCoverVideoSlot
        slotKey="cover-b"
        sceneId={slotBScene}
        resolveScenePlayback={resolveScenePlayback}
        rate={rate}
        layerFrame={layerFrame}
        opacity={opacityB}
        portraitMode={portraitMode}
        onNaturalAspect={onNaturalAspect}
        onReady={onSlotBReadyOnce}
        onPlaybackError={handlePlaybackError}
        playbackActive={videoPlaybackActive}
        mounted={slotBMounted}
      />
      {showPosterOverlay && hasPoster ? (
        <View style={styles.posterOverlay} pointerEvents="none">
          <CoverVideoPosterBackdrop
            posterModule={posterModule}
            posterUri={trimmedPoster || undefined}
            portraitLayout={layerFrame}
            viewportWidth={winW}
            viewportHeight={winH}
          />
        </View>
      ) : null}
    </View>
  );
}
