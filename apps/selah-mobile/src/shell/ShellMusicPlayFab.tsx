import { useSyncExternalStore } from "react";
import { Pressable } from "react-native";
import {
  getShellMusicNativePlaying,
  isShellMusicChromeActive,
  subscribeShellMusicNativePlaying,
} from "../audio/shellMusicNativePlaying";
import {
  getShellMusicWantPlaying,
  subscribeShellMusicWantPlaying,
} from "../audio/shellMusicWantPlaying";
import { t } from "../i18n/site-copy";
import { useMusicPlaybackOptional } from "../music/MusicPlaybackContext";
import { SHELL_ICON, SHELL_TAB_BAR_ICON, shellIconTextShadow } from "./shellChromeIcons";
import { ShellMaterialIcon } from "./ShellMaterialIcon";
import { shellTabBarStyles as styles } from "./shellTabBarStyles";

/** 底栏中央：音乐播放 / 暂停 */
export function ShellMusicPlayFab() {
  const playback = useMusicPlaybackOptional();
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
  const {
    playing = false,
    togglePlayMusic = async () => {},
    canTogglePlayback = false,
    playbackMode = "music",
  } = playback ?? {};

  const musicActive = isShellMusicChromeActive({
    playbackMode,
    playing,
    wantPlaying: musicWantPlaying,
    nativePlaying: musicNativePlaying,
  });

  return (
    <Pressable
      onPress={() => {
        void togglePlayMusic();
      }}
      disabled={!canTogglePlayback}
      style={({ pressed }) => [
        styles.scriptureFab,
        musicActive ? styles.scriptureFabActive : null,
        !canTogglePlayback ? styles.scriptureFabDisabled : null,
        pressed && canTogglePlayback ? styles.scriptureFabPressed : null,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canTogglePlayback, selected: musicActive }}
      accessibilityLabel={
        !canTogglePlayback
          ? t("playback.noTrack")
          : musicActive
            ? t("playback.pauseMusic")
            : t("playback.playMusic")
      }
    >
      <ShellMaterialIcon
        name={musicActive ? "pause" : "play-arrow"}
        size={34}
        color={musicActive ? SHELL_TAB_BAR_ICON : SHELL_ICON}
        style={shellIconTextShadow()}
      />
    </Pressable>
  );
}
