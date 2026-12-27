import { useSyncExternalStore } from "react";
import { ActivityIndicator, Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import {
  isIosMusicBackgroundMinimal,
  subscribeIosMusicBackgroundMinimal,
} from "../audio/iosMusicBackgroundQuarantine";
import { t } from "../i18n/site-copy";
import { FullBleedCoverVideo } from "./FullBleedCoverVideo";
import { isNatureSoftFocusBlurEnabled, type NatureSoftFocusPrefs } from "./natureHomePrefs";
import { NatureHomeSoftFocusLayer } from "./NatureHomeSoftFocusLayer";
import type { NatureCoverPlayback } from "./natureCoverPlayback";
import type { HomeNatureVideoPowerPolicy } from "./useHomeNatureVideoPowerPolicy";
import { homeNatureScreenStyles as styles } from "./homeNatureScreenStyles";
import { CoverVideoPosterBackdrop } from "./CoverVideoPosterBackdrop";
import { resolveNatureHomePortraitCoverLayout } from "./natureHomePortraitCoverLayout";
import { resolveLandscapeCoverLayerFrame } from "./fullBleedCoverVideoShared";

type Props = {
  videoBackdropStyle: object;
  videoStageMounted: boolean;
  sceneId: string;
  resolveScenePlayback: (id: string) => NatureCoverPlayback | null;
  posterUri: string;
  posterModule: number | null;
  forcePosterStage: boolean;
  clampedRate: number;
  showLandscapeVideo: boolean;
  homeFocused: boolean;
  /** @deprecated 前台金句不再停封面视频；保留参数以免调用方报错。 */
  verseAudioActive?: boolean;
  /** 读经朗读中：卸封面视频，避免 expo-video mix 会话打断独占 AVPlayer。 */
  scriptureAudioActive?: boolean;
  /** @deprecated 前台音乐不再强制静帧；保留参数以免调用方报错。 */
  musicAudioActive?: boolean;
  handleSceneVideoReady: (id: string) => void;
  videoPowerPolicy: HomeNatureVideoPowerPolicy;
  hasVideoStage: boolean;
  settingsOpen: boolean;
  softFocus: NatureSoftFocusPrefs;
  showSceneLoader: boolean;
};

export function HomeNatureScreenVideoStage({
  videoBackdropStyle,
  videoStageMounted,
  sceneId,
  resolveScenePlayback,
  posterUri,
  posterModule,
  forcePosterStage,
  clampedRate,
  showLandscapeVideo,
  homeFocused,
  verseAudioActive: _verseAudioActive = false,
  scriptureAudioActive = false,
  handleSceneVideoReady,
  videoPowerPolicy,
  hasVideoStage,
  settingsOpen,
  softFocus,
  showSceneLoader,
}: Props) {
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const musicBgMinimal = useSyncExternalStore(
    subscribeIosMusicBackgroundMinimal,
    isIosMusicBackgroundMinimal,
    () => false,
  );
  const trimmedPosterFallback = (posterUri ?? "").trim();
  const hasPosterFallback = posterModule != null || trimmedPosterFallback.length > 0;
  const coverLayout = showLandscapeVideo
    ? resolveLandscapeCoverLayerFrame(viewportWidth, viewportHeight)
    : resolveNatureHomePortraitCoverLayout(viewportWidth, viewportHeight);
  // 锁屏音乐：彻底卸掉 VideoView，只留静态海报，降低 jetsam 风险。
  // 前台：静音封面可与音乐/金句同在；读经独占时卸视频。
  const mountVideo = videoStageMounted && !musicBgMinimal;

  return (
    <View pointerEvents="none" style={videoBackdropStyle} collapsable={false}>
      {mountVideo ? (
        <FullBleedCoverVideo
          sceneId={sceneId}
          resolveScenePlayback={resolveScenePlayback}
          posterUri={posterUri || undefined}
          posterModule={posterModule}
          forcePosterMode={forcePosterStage}
          rate={clampedRate}
          layoutMode={showLandscapeVideo ? "landscape-cover" : "portrait-cover"}
          nativeFullCover={Platform.OS === "android"}
          onSceneVideoReady={handleSceneVideoReady}
          playbackActive={homeFocused && !scriptureAudioActive}
          crossfadeAnimated={videoPowerPolicy.crossfadeAnimated}
        />
      ) : hasPosterFallback ? (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
          <CoverVideoPosterBackdrop
            posterModule={posterModule}
            posterUri={trimmedPosterFallback || undefined}
            portraitLayout={coverLayout}
            viewportWidth={viewportWidth}
            viewportHeight={viewportHeight}
          />
        </View>
      ) : null}
      {!musicBgMinimal &&
      hasVideoStage &&
      (settingsOpen || isNatureSoftFocusBlurEnabled(softFocus) || softFocus.overlayOpacity > 0.02) ? (
        <NatureHomeSoftFocusLayer
          prefs={softFocus}
          posterUri={posterUri || undefined}
          coverLayout={coverLayout}
          viewportWidth={viewportWidth}
          viewportHeight={viewportHeight}
        />
      ) : null}
      {showSceneLoader && !musicBgMinimal ? (
        <View style={styles.sceneLoadOverlay} pointerEvents="none">
          <ActivityIndicator size="small" color="rgba(255,255,255,0.88)" />
          <Text style={styles.sceneLoadText}>{t("pages.homeNature.sceneLoading")}</Text>
        </View>
      ) : null}
    </View>
  );
}
