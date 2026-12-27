import { useCallback, useEffect, type MutableRefObject } from "react";
import { Platform } from "react-native";
import { safePauseSound } from "../audio/safeShellSound";
import { pauseShellAppMusic } from "../audio/shellMediaControls";
import { setShellMusicNativePlaying } from "../audio/shellMusicNativePlaying";
import { setShellMusicWantPlaying } from "../audio/shellMusicWantPlaying";
import { setShellNativeAudioTakeover } from "../audio/shellNativeAudioTakeover";
import type { ShellSleepTimerMinutes } from "./musicPlaybackTypes";
import type { Audio } from "expo-av";
import type { MusicPlaybackMode } from "./musicPlaybackTypes";

type Args = {
  soundRef: MutableRefObject<Audio.Sound | null>;
  playbackModeRef: MutableRefObject<MusicPlaybackMode>;
  playingStateRef: MutableRefObject<boolean>;
  sleepTimerDeadlineRef: MutableRefObject<number | null>;
  sleepTimerMinutes: 0 | ShellSleepTimerMinutes;
  setPlaying: (playing: boolean) => void;
  setSleepTimerMinutesState: (minutes: 0 | ShellSleepTimerMinutes) => void;
};

export function useMusicSleepTimerControl({
  soundRef,
  playbackModeRef,
  playingStateRef,
  sleepTimerDeadlineRef,
  sleepTimerMinutes,
  setPlaying,
  setSleepTimerMinutesState,
}: Args) {
  const pauseShellPlayback = useCallback(async () => {
    if (playbackModeRef.current === "scripture") {
      return;
    }
    const sound = soundRef.current;
    setShellMusicWantPlaying(false);
    setShellMusicNativePlaying(false);
    setShellNativeAudioTakeover(false);
    playingStateRef.current = false;
    setPlaying(false);
    // iOS 音乐走原生 AVPlayer：soundRef 常为 null，仍须 pauseAppMusic，否则只灭黄标、音频继续。
    if (Platform.OS === "ios") {
      pauseShellAppMusic();
    }
    if (sound) {
      await safePauseSound(sound);
    }
  }, [playbackModeRef, playingStateRef, setPlaying, soundRef]);

  const setSleepTimerMinutes = useCallback((minutes: 0 | ShellSleepTimerMinutes) => {
    setSleepTimerMinutesState(minutes);
    if (minutes === 0) {
      sleepTimerDeadlineRef.current = null;
      return;
    }
    sleepTimerDeadlineRef.current = Date.now() + minutes * 60 * 1000;
  }, [setSleepTimerMinutesState, sleepTimerDeadlineRef]);

  useEffect(() => {
    if (sleepTimerMinutes === 0) return;
    const id = setInterval(() => {
      const d = sleepTimerDeadlineRef.current;
      if (d == null || Date.now() < d) return;
      sleepTimerDeadlineRef.current = null;
      setSleepTimerMinutesState(0);
      void pauseShellPlayback();
    }, 1000);
    return () => clearInterval(id);
  }, [pauseShellPlayback, setSleepTimerMinutesState, sleepTimerDeadlineRef, sleepTimerMinutes]);

  return { setSleepTimerMinutes, pauseShellPlayback };
}
