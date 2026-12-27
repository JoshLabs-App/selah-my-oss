import { DeviceEventEmitter, Platform } from "react-native";
import { setShellMusicNativePlaying } from "./shellMusicNativePlaying";
import { setShellMusicWantPlaying } from "./shellMusicWantPlaying";
import { setShellNativeAudioTakeover } from "./shellNativeAudioTakeover";

/** iOS：读经等 aux 开播时停掉壳层音乐，避免 Now Playing / 原生引擎来回抢。 */
export const SHELL_MUSIC_PAUSE_FOR_AUX = "ShellMusicPauseForAux";

export function pauseShellMusicForAux(reason: string): void {
  if (Platform.OS !== "ios") return;
  setShellMusicWantPlaying(false);
  setShellMusicNativePlaying(false);
  setShellNativeAudioTakeover(false);
  DeviceEventEmitter.emit(SHELL_MUSIC_PAUSE_FOR_AUX, { reason });
}
