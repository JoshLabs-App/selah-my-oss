import { useMemo } from "react";
import type { ScriptureAudioRepeatMode } from "./scripturePlaybackTypes";

type Args = {
  soundRef: { current: unknown };
  playbackModeRef: { current: "music" | "scripture" };
};

export function useScripturePlaybackPrefs(_args: Args) {
  return useMemo(
    () => ({
      scriptureAudioRepeatMode: "off" as ScriptureAudioRepeatMode,
      scripturePlaybackRate: 1,
      scriptureAudioRepeatRef: { current: "off" as ScriptureAudioRepeatMode },
      scripturePlaybackRateRef: { current: 1 },
      setScriptureAudioRepeatMode: (_mode: ScriptureAudioRepeatMode) => {},
      setScripturePlaybackRate: async (_rate: number) => {},
    }),
    [],
  );
}
