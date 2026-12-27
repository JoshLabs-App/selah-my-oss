import { useMemo, useRef } from "react";
import type { MusicPlaybackContextValue } from "./musicPlaybackContextTypes";
import {
  buildMusicPlaybackContextValue,
  type MusicPlaybackContextValueArgs,
} from "./musicPlaybackContextValueBuild";

export function useMusicPlaybackContextValue(args: MusicPlaybackContextValueArgs): MusicPlaybackContextValue {
  const {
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
    shell,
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
    setReadHomeTodayScriptureReady,
  } = args;

  // 进度秒走 getter + 外部 tick store；勿放进 useMemo deps，否则 Home/底栏每 250ms 整树重渲染。
  const progressLive = useRef({ musicCurrentSec, scriptureCurrentSec });
  progressLive.current.musicCurrentSec = musicCurrentSec;
  progressLive.current.scriptureCurrentSec = scriptureCurrentSec;

  return useMemo(() => {
    const value = buildMusicPlaybackContextValue({
      store,
      tracks,
      trackIndex,
      playing,
      loading,
      playbackMode,
      musicCurrentSec: 0,
      musicDurationSec,
      canTogglePlayback,
      scriptureCurrentSec: 0,
      scriptureDurationSec,
      readChapterAudioAvailable,
      scripturePreparing,
      scriptureAudioRepeatMode,
      setScriptureAudioRepeatMode,
      scripturePlaybackRate,
      setScripturePlaybackRate,
      seekRatio,
      shell,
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
      setReadHomeTodayScriptureReady,
    });
    Object.defineProperties(value, {
      musicCurrentSec: {
        configurable: true,
        enumerable: true,
        get: () => progressLive.current.musicCurrentSec,
      },
      scriptureCurrentSec: {
        configurable: true,
        enumerable: true,
        get: () => progressLive.current.scriptureCurrentSec,
      },
    });
    return value;
  }, [
    store,
    tracks,
    trackIndex,
    playing,
    loading,
    playbackMode,
    musicDurationSec,
    canTogglePlayback,
    scriptureDurationSec,
    readChapterAudioAvailable,
    scripturePreparing,
    scriptureAudioRepeatMode,
    setScriptureAudioRepeatMode,
    scripturePlaybackRate,
    setScripturePlaybackRate,
    seekRatio,
    shell,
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
    setReadHomeTodayScriptureReady,
  ]);
}
