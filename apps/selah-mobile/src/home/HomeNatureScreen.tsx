import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Image, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppLocale } from "../i18n/config";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getShellMusicNativePlaying,
  isShellMusicChromeActive,
  subscribeShellMusicNativePlaying,
} from "../audio/shellMusicNativePlaying";
import {
  getShellMusicWantPlaying,
  subscribeShellMusicWantPlaying,
} from "../audio/shellMusicWantPlaying";
import { useMusicPlayback } from "../music/MusicPlaybackContext";
import { AppLogoSplash } from "../shell/AppLogoSplash";
import { useShellNavMenu } from "../shell/ShellNavMenuContext";
import { shellFullBleedBackdropStyle, useShellFullBleedFrame } from "../shell/shellLayout";
import {
  clearCoverVideoSessionPosterOnly,
  getCoverVideoPosterOnly,
  subscribeCoverVideoPosterOnly,
} from "./coverVideoPosterFallback";
import { HomeNatureScreenBottomBand } from "./HomeNatureScreenBottomBand";
import { HomeNatureScreenInteractionLayer } from "./HomeNatureScreenInteractionLayer";
import { HomeNatureScreenTopChrome } from "./HomeNatureScreenTopChrome";
import { HomeNatureScreenVideoStage } from "./HomeNatureScreenVideoStage";
import { homeNatureScreenStyles as styles } from "./homeNatureScreenStyles";
import { useHomeNatureImmersive } from "./useHomeNatureImmersive";
import { useHomeNatureSceneControl } from "./useHomeNatureSceneControl";
import { useHomeNatureScreenLoad } from "./useHomeNatureScreenLoad";
import { useHomeNatureVideoPowerPolicy } from "./useHomeNatureVideoPowerPolicy";
import { useHomeOrientationUnlock } from "./useHomeOrientationUnlock";
import { logStartupTiming } from "../debug/startupTiming";

export function HomeNatureScreen() {
  const { locale } = useLocale();
  const insets = useSafeAreaInsets();
  const fullBleedFrame = useShellFullBleedFrame();
  const coverVideoPosterOnly = useSyncExternalStore(
    subscribeCoverVideoPosterOnly,
    getCoverVideoPosterOnly,
    getCoverVideoPosterOnly,
  );

  const musicWantPlaying = useSyncExternalStore(
    subscribeShellMusicWantPlaying,
    getShellMusicWantPlaying,
    getShellMusicWantPlaying,
  );
  const musicNativePlaying = useSyncExternalStore(
    subscribeShellMusicNativePlaying,
    getShellMusicNativePlaying,
    getShellMusicNativePlaying,
  );
  const { playing, playbackMode } = useMusicPlayback();
  const { open: navMenuOpen } = useShellNavMenu();

  const [ambientStripViewportWidth, setAmbientStripViewportWidth] = useState(0);
  const [startupReady, setStartupReady] = useState(Platform.OS !== "android");
  const firstRenderLoggedRef = useRef(false);
  const settingsLoggedRef = useRef(false);
  const videoMountedLoggedRef = useRef(false);

  useEffect(() => {
    if (firstRenderLoggedRef.current) return;
    firstRenderLoggedRef.current = true;
    logStartupTiming("home", "first_render");
  }, []);

  useEffect(() => {
    if (startupReady) return;
    const timer = setTimeout(() => setStartupReady(true), 0);
    return () => clearTimeout(timer);
  }, [startupReady]);

  useHomeOrientationUnlock(startupReady);

  const load = useHomeNatureScreenLoad();

  const liveVideoEnabled = load.liveVideoEnabled;
  const showLiveVideo = liveVideoEnabled;
  useEffect(() => {
    if (liveVideoEnabled) clearCoverVideoSessionPosterOnly();
  }, [liveVideoEnabled]);
  const preferSoftPoster = !showLiveVideo;
  const videoPowerPolicy = useHomeNatureVideoPowerPolicy({
    liveVideoEnabled,
  });
  const forcePosterStage = !showLiveVideo;
  const stageSoftFocus = {
    overlayOpacity: load.softFocus.overlayOpacity,
    blurPx: 0,
  };
  const musicModeActive = isShellMusicChromeActive({
    playbackMode,
    playing,
    wantPlaying: musicWantPlaying,
    nativePlaying: musicNativePlaying,
  });

  const scene = useHomeNatureSceneControl({
    baseUrl: load.baseUrl,
    homeFocused: load.homeFocused,
    homeFocusedRef: load.homeFocusedRef,
    naturePackRev: load.naturePackRev,
    loading: load.loading,
    error: load.error,
    settings: load.settings,
    localActiveId: load.localActiveId,
    setLocalActiveId: load.setLocalActiveId,
    loopAllScenesEnabled: load.loopAllScenesEnabled,
    setLoopAllScenesEnabled: load.setLoopAllScenesEnabled,
    sceneUsageMap: load.sceneUsageMap,
    setSceneUsageMap: load.setSceneUsageMap,
    activeAmbientSlotId: load.activeAmbientSlotId,
    setActiveAmbientSlotId: load.setActiveAmbientSlotId,
    coverVideoPosterOnly: !showLiveVideo && coverVideoPosterOnly,
    forcePosterStage,
    preferSoftPoster,
    videoPowerPolicy,
    musicModeActive,
    scriptureModeActive: false,
    voiceActive: false,
    enabled: startupReady,
  });

  const immersive = useHomeNatureImmersive({
    insets,
    hasVideoStage: scene.hasVideoStage,
    loading: load.loading,
    error: load.error,
    settingsOpen: navMenuOpen,
    showSceneLoader: scene.showSceneLoader,
    sceneId: scene.sceneId,
    sceneList: scene.sceneList,
    selectScene: scene.selectScene,
    enabled: startupReady,
  });

  useEffect(() => {
    if (settingsLoggedRef.current || !load.settings?.videos.length) return;
    settingsLoggedRef.current = true;
    logStartupTiming("home", "settings_ready", `videos=${load.settings.videos.length}`);
  }, [load.settings]);

  useEffect(() => {
    if (videoMountedLoggedRef.current || !load.videoStageMounted) return;
    videoMountedLoggedRef.current = true;
    logStartupTiming("home", "video_stage_mounted");
  }, [load.videoStageMounted]);

  if (load.loading && !load.settings?.videos.length) {
    return <AppLogoSplash />;
  }

  const chromeVisible = !immersive.showAutoImmersive;
  const videoBackdropStyle =
    Platform.OS === "android"
      ? {
          ...shellFullBleedBackdropStyle(fullBleedFrame),
          bottom: -Math.max(insets.bottom, 0),
        }
      : styles.fullBleedBackdropFill;

  return (
    <View style={styles.root}>
      <StatusBar hidden={false} style="auto" translucent backgroundColor="transparent" />

      <HomeNatureScreenVideoStage
        videoBackdropStyle={videoBackdropStyle}
        videoStageMounted={load.videoStageMounted}
        sceneId={scene.sceneId}
        resolveScenePlayback={scene.resolveScenePlayback}
        posterUri={scene.posterUri}
        posterModule={scene.posterModule}
        forcePosterStage={forcePosterStage}
        clampedRate={scene.clampedRate}
        showLandscapeVideo={immersive.showLandscapeVideo}
        homeFocused={load.homeFocused}
        verseAudioActive={false}
        scriptureAudioActive={false}
        handleSceneVideoReady={scene.handleSceneVideoReady}
        videoPowerPolicy={videoPowerPolicy}
        hasVideoStage={scene.hasVideoStage}
        settingsOpen={navMenuOpen}
        softFocus={stageSoftFocus}
        showSceneLoader={scene.showSceneLoader}
      />

      <HomeNatureScreenInteractionLayer
        autoImmersive={immersive.showAutoImmersive}
        enabled={!navMenuOpen}
        onInteraction={immersive.toggleHomeChrome}
      />

      {chromeVisible ? (
        <>
          <View
            style={[
              styles.homeWordmarkWrap,
              { top: insets.top + (immersive.showLandscapeVideo ? 28 : 44) },
            ]}
            pointerEvents="none"
            importantForAccessibility="no"
          >
            <Image
              source={require("../../assets/selah-logo-white.png")}
              style={styles.homeWordmark}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
          </View>

          <HomeNatureScreenTopChrome insets={insets} />

          <HomeNatureScreenBottomBand
            locale={locale as AppLocale}
            baseUrl={load.baseUrl}
            landscapeLayout={immersive.showLandscapeVideo}
            sceneStripBottomPad={immersive.bottomNavSlot}
            activeAmbientSlotId={load.activeAmbientSlotId}
            toggleAmbientSlot={load.toggleAmbientSlot}
            ambientStripViewportWidth={ambientStripViewportWidth}
            onAmbientStripLayout={setAmbientStripViewportWidth}
            sceneScrollRef={scene.sceneScrollRef}
            sceneList={scene.sceneList}
            sceneStripViewportWidth={scene.sceneStripViewportWidth}
            onSceneStripLayout={scene.onSceneStripLayout}
            loopAllScenesEnabled={load.loopAllScenesEnabled}
            sceneId={scene.sceneId}
            enableLoopAllScenes={load.enableLoopAllScenes}
            selectScene={scene.selectScene}
          />
        </>
      ) : null}
    </View>
  );
}
