export function resolveReadChapterAudioAvailable(
  _readChapterRef: { current: unknown },
  _readChapter: unknown,
  _readHomeTodayAudioReady: boolean,
): boolean {
  return false;
}

export function resolveCanTogglePlayback(
  tracks: unknown[],
  _readChapterAudioAvailable: boolean,
): boolean {
  return tracks.length > 0;
}
