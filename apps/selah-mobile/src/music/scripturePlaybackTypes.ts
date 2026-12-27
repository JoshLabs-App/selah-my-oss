export type ScriptureAudioRepeatMode = "off" | "one" | "all";

export type ReadChapterPlaybackRegistration = {
  bookId: string;
  chapter: number;
  bookName: string;
  translationId: string;
  chapterAudioSrc?: string | null;
};

export type ScriptureShellPlaybackBridge = {
  soundRef: { current: unknown };
  activeSoundIdRef: { current: number };
  playbackEpochRef: { current: number };
  playbackModeRef: { current: "music" | "scripture" };
  unloadCurrent: () => Promise<void>;
  endMusicSession: () => void;
};
