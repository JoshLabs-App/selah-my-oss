import { useEffect, useRef } from "react";
import { AppState, DeviceEventEmitter, Platform, type AppStateStatus } from "react-native";
import { safePauseSound } from "../audio/safeShellSound";
import { SHELL_MUSIC_PAUSE_FOR_AUX } from "../audio/pauseShellMusicForAux";
import { getShellAuxMediaOwner } from "../audio/shellAuxMediaOwner";
import { pauseShellAppMusic } from "../audio/shellMediaControls";
import { setShellMusicNativePlaying } from "../audio/shellMusicNativePlaying";
import { getShellMusicWantPlaying, setShellMusicWantPlaying } from "../audio/shellMusicWantPlaying";
import { setShellNativeAudioTakeover } from "../audio/shellNativeAudioTakeover";
import { stopNatureAmbientForExclusiveMusic } from "../nature/natureAmbientExclusiveStop";
import type { MusicBackgroundRecoveryCtx } from "./musicResumeAfterInterruption";

type Args = MusicBackgroundRecoveryCtx & {
  setMusicCurrentSec?: (sec: number) => void;
  setMusicDurationSec?: (sec: number) => void;
  pauseShellPlayback?: () => Promise<void>;
};

/**
 * iOS：music 由原生 AVAudioPlayer 独占。JS 侧 pause expo-av，进度听 NativeProgress。
 * 不再在回前台时 release（避免交回哑掉的 expo-av）。
 */
export function useMusicNativeTakeover(ctx: Args): void {
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  useEffect(() => {
    const onTakeover = () => {
      // 用户已点停时勿被 Takeover 又拉回 wantPlaying。
      if (!getShellMusicWantPlaying()) return;
      setShellNativeAudioTakeover(true);
      // 停 JS 音乐轨；环境音前台仍可混播，锁屏时由 AppState 隔离。
      const sound = ctxRef.current.soundRef.current;
      if (sound) void safePauseSound(sound);
    };

    const onProgress = (payload?: unknown) => {
      if (!payload || typeof payload !== "object") return;
      const playing = (payload as { playing?: unknown }).playing;
      // 仍要听歌时勿被偶发 playing=false（金句开轨瞬间）把 UI 黄标打灭。
      if (playing === false) {
        setShellMusicNativePlaying(false);
        return;
      }
      if (playing !== true) return;
      // 读经占用同一原生 AVPlayer：进度 playing=true 属于读经本身。
      // 旧逻辑在 scripture 模式里 pauseAppMusic，会把读经在约 1–2s 掐死。
      if (ctxRef.current.playbackModeRef.current === "scripture") {
        setShellMusicNativePlaying(false);
        return;
      }
      // 未点音乐：环境音 / 金句 / 预加载进度不得开音乐黄标，也不得把 wantPlaying 拉起来。
      if (!getShellMusicWantPlaying()) {
        return;
      }
      const progressKind = String((payload as { kind?: unknown }).kind ?? "");
      if (progressKind === "verse" || progressKind === "ambient") {
        return;
      }
      setShellMusicNativePlaying(true);
      setShellNativeAudioTakeover(true);
      const pos = Number((payload as { positionSec?: unknown }).positionSec);
      const dur = Number((payload as { durationSec?: unknown }).durationSec);
      const c = ctxRef.current;
      if (Number.isFinite(pos) && pos >= 0) {
        c.setMusicCurrentSec?.(pos);
      }
      if (Number.isFinite(dur) && dur > 0) {
        c.setMusicDurationSec?.(dur);
      }
      c.playingStateRef.current = true;
      c.setPlaying(true);
    };

    const onStopped = () => {
      setShellMusicNativePlaying(false);
      setShellNativeAudioTakeover(false);
      setShellMusicWantPlaying(false);
      const c = ctxRef.current;
      c.playingStateRef.current = false;
      c.setPlaying(false);
    };

    const onRelease = () => {
      setShellMusicNativePlaying(false);
      setShellNativeAudioTakeover(false);
    };

    const onPauseForAux = () => {
      const c = ctxRef.current;
      setShellMusicNativePlaying(false);
      setShellMusicWantPlaying(false);
      setShellNativeAudioTakeover(false);
      c.playingStateRef.current = false;
      c.setPlaying(false);
      // 读经等 aux 抢播：必须停原生，否则出现「有声无黄标」。
      if (Platform.OS === "ios") {
        pauseShellAppMusic();
      }
      const pause = c.pauseShellPlayback;
      if (pause) {
        void pause();
        return;
      }
      const sound = c.soundRef.current;
      if (sound) void safePauseSound(sound);
    };

    const subTake = DeviceEventEmitter.addListener("ShellMediaNativeTakeover", onTakeover);
    const subProgress = DeviceEventEmitter.addListener("ShellMediaNativeProgress", onProgress);
    const subStopped = DeviceEventEmitter.addListener("ShellMediaNativeStopped", onStopped);
    const subRelease = DeviceEventEmitter.addListener("ShellMediaNativeRelease", onRelease);
    const subAux = DeviceEventEmitter.addListener(SHELL_MUSIC_PAUSE_FOR_AUX, onPauseForAux);
    return () => {
      subTake.remove();
      subProgress.remove();
      subStopped.remove();
      subRelease.remove();
      subAux.remove();
      setShellMusicNativePlaying(false);
      setShellNativeAudioTakeover(false);
    };
  }, []);

  // iOS：仅壳层音乐后台时停 aux/环境音。金句/读经本身走原生 takeover，勿 pause。
  useEffect(() => {
    if (Platform.OS !== "ios") return;
    const sync = (state: AppStateStatus) => {
      if (state === "active") return;
      if (!getShellMusicWantPlaying()) return;
      const aux = getShellAuxMediaOwner();
      if (aux?.id && aux.id !== "home-golden-verse" && aux.pause) void aux.pause();
      void stopNatureAmbientForExclusiveMusic();
      // 音乐后台：丢掉 JS 侧 expo-av 轨引用（原生引擎继续播）。
      const sound = ctxRef.current.soundRef.current;
      if (sound) {
        void safePauseSound(sound);
        ctxRef.current.soundRef.current = null;
        void sound.unloadAsync().catch(() => {});
      }
    };
    sync(AppState.currentState);
    const sub = AppState.addEventListener("change", sync);
    return () => sub.remove();
  }, []);
}
