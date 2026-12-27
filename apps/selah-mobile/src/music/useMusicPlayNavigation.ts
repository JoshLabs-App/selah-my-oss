import { useCallback, type MutableRefObject } from "react";
import { pickRandomNextTrackIndex, pickRandomNextTrackIndexInAlbum } from "./musicCalmPlayback";
import type { MusicRepeatMode } from "./musicPlaybackTypes";
import type { PlaybackTrack } from "./types";

type Args = {
  trackIndex: number;
  tracks: PlaybackTrack[];
  tracksLength: number;
  musicRepeatModeRef: MutableRefObject<MusicRepeatMode>;
  playTrackAt: (index: number, opts?: { autoPlay?: boolean }) => Promise<boolean>;
};

export function useMusicPlayNavigation({
  trackIndex,
  tracks,
  tracksLength,
  musicRepeatModeRef,
  playTrackAt,
}: Args) {
  const playNext = useCallback(async () => {
    if (musicRepeatModeRef.current === "all") {
      await playTrackAt(pickRandomNextTrackIndexInAlbum(tracks, trackIndex, tracksLength));
      return;
    }
    await playTrackAt(pickRandomNextTrackIndex(trackIndex, tracksLength));
  }, [musicRepeatModeRef, playTrackAt, trackIndex, tracks, tracksLength]);

  const playPrev = useCallback(async () => {
    await playTrackAt(trackIndex - 1);
  }, [playTrackAt, trackIndex]);

  return { playNext, playPrev };
}
