import { useMemo, useRef } from "react";
import type { ReadChapterPlaybackRegistration, ScriptureShellPlaybackBridge } from "./scripturePlaybackTypes";

type Args = {
  bridge: ScriptureShellPlaybackBridge;
  readChapter: ReadChapterPlaybackRegistration | null;
  setReadChapter: (reg: ReadChapterPlaybackRegistration | null) => void;
  setPlaying: (playing: boolean) => void;
  setPlaybackMode: (mode: "music" | "scripture") => void;
  setScripturePreparing: (preparing: boolean) => void;
  setScriptureCurrentSec: (sec: number) => void;
  setScriptureDurationSec: (sec: number) => void;
  scripturePlaybackRateRef: { current: number };
  scriptureAudioRepeatRef: { current: string };
  lastScriptureProgressSecRef: { current: number };
};

export function useScriptureShellPlayback(_args: Args) {
  const readChapterRef = useRef<ReadChapterPlaybackRegistration | null>(null);
  const scriptureSrcRef = useRef<string | null>(null);

  return useMemo(
    () => ({
      readChapterRef,
      scriptureSrcRef,
      scriptureWantPlayingRef: { current: false },
      scripturePlayInFlightRef: { current: false },
      scriptureStopAtSecRef: { current: null as number | null },
      autoPlayScriptureRef: { current: false },
      scriptureChapterEndHandledRef: { current: false },
      scriptureChapterHandoffRef: { current: null as unknown },
      scriptureLastProgressMsRef: { current: 0 },
      scriptureLastProgressAtRef: { current: 0 },
      tryPlayScriptureWithFallback: async () => false,
      togglePlayScripture: async () => false,
      stopScripturePlayback: async () => {},
      playScriptureChapter: async () => false,
      registerReadChapter: () => {},
      resolveActiveReadChapter: () => null as ReadChapterPlaybackRegistration | null,
    }),
    [],
  );
}
