import { getShellAuxMediaOwner } from "./shellAuxMediaOwner";
import { syncShellMediaSession, type ShellMediaSessionPayload } from "./shellMediaControls";
import {
  getShellMusicPlayableAssetUri,
  isPlausibleShellMusicAssetUri,
  normalizeShellMusicFileUri,
} from "./shellMusicPlayableAssetUri";
import { getShellMediaSceneArtworkUri } from "./shellMediaSceneArtwork";
import { getShellMusicWantPlaying } from "./shellMusicWantPlaying";
import type { MusicPlaybackMode } from "../music/musicPlaybackTypes";
import type { PlaybackTrack } from "../music/types";

export type ShellMediaSessionArgs = {
  playing: boolean;
  playbackMode: MusicPlaybackMode;
  tracks: PlaybackTrack[];
  trackIndex: number;
  musicCurrentSec: number;
  musicDurationSec: number;
  scriptureCurrentSec: number;
  scriptureDurationSec: number;
  readChapter: null;
};

const liveArgsRef: { current: ShellMediaSessionArgs | null } = { current: null };

export function setShellMediaSessionLiveArgs(args: ShellMediaSessionArgs): void {
  liveArgsRef.current = args;
}

export function patchShellMediaSessionLiveArgs(
  patch: Partial<ShellMediaSessionArgs>,
): void {
  const base = liveArgsRef.current;
  if (!base) {
    liveArgsRef.current = {
      playing: false,
      playbackMode: "music",
      tracks: [],
      trackIndex: 0,
      musicCurrentSec: 0,
      musicDurationSec: 0,
      scriptureCurrentSec: 0,
      scriptureDurationSec: 0,
      readChapter: null,
      ...patch,
    };
    return;
  }
  liveArgsRef.current = { ...base, ...patch };
}

export function buildShellMediaSessionPayload(
  args: ShellMediaSessionArgs,
): ShellMediaSessionPayload | null {
  const { playing, tracks, trackIndex, musicCurrentSec, musicDurationSec } = args;
  const track = tracks[trackIndex];
  if (!track) return null;
  const playable = getShellMusicPlayableAssetUri();
  const trackSrc = (track.src || "").trim();
  const rawAsset = (
    (playable && isPlausibleShellMusicAssetUri(playable) ? playable : "") ||
    (trackSrc && isPlausibleShellMusicAssetUri(trackSrc) ? trackSrc : trackSrc) ||
    ""
  ).trim();
  return {
    title: track.title,
    artist: track.artist,
    album: track.album,
    assetUri: rawAsset ? normalizeShellMusicFileUri(rawAsset) : rawAsset,
    artworkUri: getShellMediaSceneArtworkUri(),
    durationSec: musicDurationSec > 0 ? musicDurationSec : track.durationSec ?? 0,
    positionSec: musicCurrentSec,
    playing,
    kind: "music",
  };
}

export function refreshShellMediaSession(
  overrides?: Partial<
    Pick<
      ShellMediaSessionArgs,
      "playing" | "musicCurrentSec" | "musicDurationSec"
    >
  >,
): void {
  const base = liveArgsRef.current;
  if (!base) return;
  const merged = { ...base, ...overrides };
  if (!merged.playing) {
    if (getShellMusicWantPlaying()) {
      const keep = buildShellMediaSessionPayload({ ...merged, playing: true });
      if (keep) {
        syncShellMediaSession(keep);
        return;
      }
    }
    const auxPayload = getShellAuxMediaOwner()?.buildPayload() ?? null;
    if (auxPayload) {
      syncShellMediaSession(auxPayload);
      return;
    }
  }
  const payload = buildShellMediaSessionPayload({
    ...merged,
    playing: getShellMusicWantPlaying() && merged.playing,
  });
  if (!payload) {
    syncShellMediaSession(null);
    return;
  }
  syncShellMediaSession(payload);
}
