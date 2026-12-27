import { useCallback } from "react";
import { getShellAuxMediaOwner } from "../audio/shellAuxMediaOwner";
import { getShellMusicWantPlaying } from "../audio/shellMusicWantPlaying";
import { useShellMediaControlsSync } from "../audio/useShellMediaControlsSync";
import {
  resolveCanTogglePlayback,
  resolveReadChapterAudioAvailable,
} from "./musicPlaybackAvailability";
import { syncMusicPlaybackControlSnapshot } from "./musicPlaybackControlSnapshot";
import { publishMusicPlaybackProgressTick } from "./musicPlaybackProgressTick";
import { useMusicPlaybackContextValue } from "./useMusicPlaybackContextValue";
import { useMusicPlaybackProviderSetup } from "./useMusicPlaybackProviderSetup";
import { useMusicPlaybackShellWiring } from "./useMusicPlaybackShellWiring";
import { recoverMusicPlaybackAfterBackground } from "./musicResumeAfterInterruption";
import type { MusicPlaybackContextValue } from "./musicPlaybackContextTypes";

export function useMusicPlaybackProvider(): MusicPlaybackContextValue {
  const setup = useMusicPlaybackProviderSetup();
  const {
    refs,
    state,
    tracks,
    setMusicPackRevision,
    syncPlayingState,
    endMusicSession,
    persistMusicResume,
    scripturePrefs,
    shellControls,
    catalog,
    readChapter,
    setReadChapter,
    setPlaying,
    setPlaybackMode,
    setScripturePreparing,
    setScriptureCurrentSec,
    setScriptureDurationSec,
    setTrackIndex,
    setMusicCurrentSec,
    setMusicDurationSec,
    setDownloadingTrackId,
  } = setup;

  const {
    store,
    trackIndex,
    playing,
    loading,
    playbackMode,
    scriptureCurrentSec,
    scriptureDurationSec,
    scripturePreparing,
    musicCurrentSec,
    musicDurationSec,
    musicRepeatMode,
    sleepTimerMinutes,
    musicCatalogUpdateAvailable,
    downloadingTrackId,
    readHomeTodayAudioReady,
    setReadHomeTodayAudioReady,
  } = state;

  const {
    scriptureAudioRepeatMode,
    scripturePlaybackRate,
    scriptureAudioRepeatRef,
    scripturePlaybackRateRef,
    setScriptureAudioRepeatMode,
    setScripturePlaybackRate,
  } = scripturePrefs;

  const {
    setMusicRepeatMode,
    toggleMusicRepeatOne,
    toggleMusicRepeatAll,
    setSleepTimerMinutes,
    seekRatio,
    setMusicGain,
    pauseShellPlayback,
  } = shellControls;

  const { checkMusicCatalogUpdate, downloadMusicCatalogUpdate } = catalog;

  const shell = useMusicPlaybackShellWiring({
    refs,
    tracks,
    trackIndex,
    playing,
    scripturePreparing,
    readChapter,
    setReadChapter,
    setPlaying,
    setPlaybackMode,
    setScripturePreparing,
    setScriptureCurrentSec,
    setScriptureDurationSec,
    setTrackIndex,
    setMusicCurrentSec,
    setMusicDurationSec,
    setDownloadingTrackId,
    setMusicPackRevision,
    scripturePlaybackRateRef,
    scriptureAudioRepeatRef,
    syncPlayingState,
    persistMusicResume,
    endMusicSession,
  });

  const togglePlayScripture = useCallback(async () => false, []);

  const readChapterAudioAvailable = resolveReadChapterAudioAvailable(
    shell.readChapterRef,
    readChapter,
    readHomeTodayAudioReady,
  );
  const canTogglePlayback = resolveCanTogglePlayback(tracks, readChapterAudioAvailable);

  const ensureShellPlaybackActive = useCallback(async () => {
    const recovered = await recoverMusicPlaybackAfterBackground({
      playbackModeRef: refs.playbackModeRef,
      soundRef: refs.soundRef,
      playingStateRef: refs.playingStateRef,
      musicGainRef: refs.musicGainRef,
      setPlaying,
    });
    if (!recovered && !playing) {
      await shell.togglePlayMusic();
      return;
    }
    if (!recovered) {
      const aux = getShellAuxMediaOwner();
      if (aux) await aux.resume();
    }
  }, [playing, refs, setPlaying, shell]);

  syncMusicPlaybackControlSnapshot(playing, playbackMode, togglePlayScripture);
  publishMusicPlaybackProgressTick(musicCurrentSec, scriptureCurrentSec);

  useShellMediaControlsSync({
    loading,
    playing,
    playbackMode,
    tracks,
    trackIndex,
    musicCurrentSec,
    musicDurationSec,
    ensureShellPlaybackActive,
    togglePlayMusic: shell.togglePlayMusic,
    pauseShellPlayback,
    playNext: shell.playNext,
    playPrev: shell.playPrev,
    playTrackAt: shell.playTrackAt,
  });

  return useMusicPlaybackContextValue({
    store,
    tracks,
    trackIndex,
    playing,
    loading,
    playbackMode,
    musicCurrentSec,
    musicDurationSec,
    canTogglePlayback,
    scriptureCurrentSec,
    scriptureDurationSec,
    readChapterAudioAvailable,
    scripturePreparing,
    scriptureAudioRepeatMode,
    setScriptureAudioRepeatMode,
    scripturePlaybackRate,
    setScripturePlaybackRate,
    seekRatio,
    shell: { ...shell, togglePlayScripture },
    setMusicGain,
    musicRepeatMode,
    setMusicRepeatMode,
    toggleMusicRepeatOne,
    toggleMusicRepeatAll,
    sleepTimerMinutes,
    setSleepTimerMinutes,
    musicCatalogUpdateAvailable,
    checkMusicCatalogUpdate,
    downloadMusicCatalogUpdate,
    downloadingTrackId,
    setReadHomeTodayScriptureReady: setReadHomeTodayAudioReady,
  });
}
