import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import {
  clearShellMediaSessionUserDismissed,
  markShellMediaSessionUserDismissed,
  subscribeShellMediaRemoteCommands,
  syncShellMediaSession,
} from "./shellMediaControls";
import {
  getShellMusicWantPlaying,
  subscribeShellMusicWantPlaying,
} from "./shellMusicWantPlaying";
import { isShellNativeAudioTakeover } from "./shellNativeAudioTakeover";
import {
  buildShellMediaSessionPayload,
  refreshShellMediaSession,
  setShellMediaSessionLiveArgs,
} from "./shellMediaSessionPayload";
import type { MusicPlaybackMode } from "../music/musicPlaybackTypes";
import type { PlaybackTrack } from "../music/types";

type Args = {
  loading: boolean;
  playing: boolean;
  playbackMode: MusicPlaybackMode;
  tracks: PlaybackTrack[];
  trackIndex: number;
  musicCurrentSec: number;
  musicDurationSec: number;
  ensureShellPlaybackActive: () => Promise<void>;
  togglePlayMusic: () => Promise<void>;
  pauseShellPlayback: () => Promise<void>;
  playNext: () => Promise<void>;
  playPrev: () => Promise<void>;
  playTrackAt: (index: number, opts?: { autoPlay?: boolean }) => Promise<boolean>;
};

export function useShellMediaControlsSync(args: Args): void {
  const argsRef = useRef(args);
  argsRef.current = args;

  useEffect(() => {
    const sync = () => {
      const a = argsRef.current;
      setShellMediaSessionLiveArgs({
        playing: a.playing,
        playbackMode: a.playbackMode,
        tracks: a.tracks,
        trackIndex: a.trackIndex,
        musicCurrentSec: a.musicCurrentSec,
        musicDurationSec: a.musicDurationSec,
        scriptureCurrentSec: 0,
        scriptureDurationSec: 0,
        readChapter: null,
      });
      refreshShellMediaSession();
    };
    sync();
    const unsubMusic = subscribeShellMusicWantPlaying(sync);
    return () => {
      unsubMusic();
    };
  }, []);

  useEffect(() => {
    return subscribeShellMediaRemoteCommands({
      onPlay: () => {
        void argsRef.current.ensureShellPlaybackActive();
      },
      onPause: () => {
        markShellMediaSessionUserDismissed();
        void argsRef.current.pauseShellPlayback();
      },
      onToggle: () => {
        const a = argsRef.current;
        if (a.playing) {
          markShellMediaSessionUserDismissed();
          void a.pauseShellPlayback();
          return;
        }
        void a.ensureShellPlaybackActive();
      },
      onNext: () => {
        void argsRef.current.playNext();
      },
      onPrevious: () => {
        void argsRef.current.playPrev();
      },
    });
  }, []);
}
