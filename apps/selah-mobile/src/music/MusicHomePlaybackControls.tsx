import { Text, View } from "react-native";
import type { AppLocale } from "../i18n/config";
import { MinimalProgressBar } from "../ui/MinimalProgressBar";
import { MusicHomeTransportButtonRow } from "./MusicHomeTransportButtonRow";
import { stepFilteredTrackIndex } from "./musicHomeFilteredTrackStep";
import { musicHomePlaybackControlsStyles as styles } from "./musicHomePlaybackControlsStyles";
import { musicCopy } from "./musicCopy";
import { formatPlaybackClock } from "./musicPlaybackProgress";
import type { MusicRepeatMode } from "./musicPlaybackTypes";
import { SPLASH_BACKGROUND as LOGO_COLOR } from "../shell/splash-branding.generated";

type Props = {
  locale: AppLocale;
  playing: boolean;
  canTogglePlayback: boolean;
  onTogglePlay: () => void;
  position: number;
  duration: number;
  progress: number;
  musicRepeatMode: MusicRepeatMode;
  filteredTrackIndices: number[];
  currentFilteredIndex: number;
  onSeekStart: () => void;
  onSeekPreview: (ratio: number) => void;
  onSeekRatio: (ratio: number) => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onToggleRepeatOne: () => void;
  onToggleRepeatAll: () => void;
  onPlayTrackAt: (index: number) => void;
};

export function MusicHomePlaybackControls({
  locale,
  playing,
  canTogglePlayback,
  onTogglePlay,
  position,
  duration,
  progress,
  musicRepeatMode,
  filteredTrackIndices,
  currentFilteredIndex,
  onSeekStart,
  onSeekPreview,
  onSeekRatio,
  onPrevTrack,
  onNextTrack,
  onToggleRepeatOne,
  onToggleRepeatAll,
  onPlayTrackAt,
}: Props) {
  const goPrev = () => {
    const step = stepFilteredTrackIndex(filteredTrackIndices, currentFilteredIndex, "prev");
    if (step == null) {
      onPrevTrack();
      return;
    }
    onPlayTrackAt(filteredTrackIndices[step]!);
  };

  const goNext = () => {
    const step = stepFilteredTrackIndex(filteredTrackIndices, currentFilteredIndex, "next");
    if (step == null) {
      onNextTrack();
      return;
    }
    onPlayTrackAt(filteredTrackIndices[step]!);
  };

  return (
    <View style={styles.playerDock}>
      <View style={styles.scrubber}>
        <MinimalProgressBar
          progress={progress}
          disabled={!duration}
          accessibilityLabel={musicCopy.progress}
          trackColor="rgba(255,255,255,0.18)"
          fillColor={LOGO_COLOR}
          onSeekStart={onSeekStart}
          onSeekPreview={onSeekPreview}
          onSeekRatio={onSeekRatio}
        />
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatPlaybackClock(position)}</Text>
          <Text style={styles.timeText}>{formatPlaybackClock(duration)}</Text>
        </View>
      </View>
      <MusicHomeTransportButtonRow
        locale={locale}
        playing={playing}
        canTogglePlayback={canTogglePlayback}
        musicRepeatMode={musicRepeatMode}
        onPrev={goPrev}
        onNext={goNext}
        onTogglePlay={onTogglePlay}
        onToggleRepeatOne={onToggleRepeatOne}
        onToggleRepeatAll={onToggleRepeatAll}
      />
    </View>
  );
}
