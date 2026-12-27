import { useEffect, useRef } from "react";
import { AppState, DeviceEventEmitter, Platform, type AppStateStatus } from "react-native";
import { getShellMusicWantPlaying, subscribeShellMusicWantPlaying } from "../audio/shellMusicWantPlaying";
import { isShellNativeAudioTakeover } from "../audio/shellNativeAudioTakeover";
import {
  recoverMusicPlaybackAfterBackground,
  type MusicBackgroundRecoveryCtx,
} from "./musicResumeAfterInterruption";

type Args = MusicBackgroundRecoveryCtx & {
  playing: boolean;
};

function shouldRecoverMusic(ctx: MusicBackgroundRecoveryCtx, _playing: boolean): boolean {
  if (ctx.playbackModeRef.current !== "music") return false;
  // 与 recoverMusicPlaybackAfterBackground 一致：仅 wantPlaying，避免暂停后被 UI 旧态拉回。
  return getShellMusicWantPlaying();
}

/** 音乐：锁屏/后台被系统掐掉后自动续播（对齐读经 interruption recovery）。 */
export function useMusicInterruptionRecovery({ playing, ...ctx }: Args): void {
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    // iOS 原生独占：后台勿 2s 轮询（会拖高 JS CPU，约数分钟后被系统杀进程）。
    if (Platform.OS === "ios") return;
    if (!shouldRecoverMusic(ctxRef.current, playing)) return;

    const tick = () => {
      if (!shouldRecoverMusic(ctxRef.current, playingRef.current)) return;
      void recoverMusicPlaybackAfterBackground(ctxRef.current);
    };

    tick();
    const interval = setInterval(tick, playing || getShellMusicWantPlaying() ? 2000 : 1200);
    const unsubWant = subscribeShellMusicWantPlaying(() => {
      if (shouldRecoverMusic(ctxRef.current, playingRef.current)) tick();
    });
    return () => {
      clearInterval(interval);
      unsubWant();
    };
  }, [playing]);

  useEffect(() => {
    const sync = (state: AppStateStatus) => {
      // iOS：只在回前台时补一次；后台交给原生 AVPlayer。
      if (Platform.OS === "ios") {
        if (state !== "active") return;
        if (!shouldRecoverMusic(ctxRef.current, playingRef.current)) return;
        if (isShellNativeAudioTakeover()) return;
        void recoverMusicPlaybackAfterBackground(ctxRef.current);
        return;
      }
      if (state !== "active" && state !== "inactive" && state !== "background") return;
      if (!shouldRecoverMusic(ctxRef.current, playingRef.current)) return;
      void recoverMusicPlaybackAfterBackground(ctxRef.current);
    };
    const sub = AppState.addEventListener("change", sync);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const onNative = () => {
      if (!shouldRecoverMusic(ctxRef.current, playingRef.current)) return;
      // iOS 原生已在播：勿再走 expo-av recover。
      if (Platform.OS === "ios" && isShellNativeAudioTakeover()) return;
      void recoverMusicPlaybackAfterBackground(ctxRef.current);
    };
    const sub = DeviceEventEmitter.addListener("AudioSessionInterruptionEnded", onNative);
    const pulse = DeviceEventEmitter.addListener("ShellMediaPlaybackPulse", onNative);
    return () => {
      sub.remove();
      pulse.remove();
    };
  }, []);
}
