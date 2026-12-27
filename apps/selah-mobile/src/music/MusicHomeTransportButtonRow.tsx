import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, View } from "react-native";
import { resolveUiText } from "../i18n/site-copy";
import type { AppLocale } from "../i18n/config";
import { ShellSwipeExclude } from "../shell/ShellSwipeExclude";
import { shellPlaybackTransportMetrics as tm } from "../shell/shellPlaybackTransportLayout";
import { MusicRepeatAllIcon, MusicRepeatOneIcon } from "./MusicHomeControlIcons";
import { musicCopy } from "./musicCopy";
import { musicHomePlaybackControlsStyles as styles } from "./musicHomePlaybackControlsStyles";
import type { MusicRepeatMode } from "./musicPlaybackTypes";

/** 深色底对照读经页：ink→白，muted→半透明白，播放键上图标→深色 */
const INK = "#FFFFFF";
const MUTED = "rgba(255,255,255,0.48)";
const ON_PLAY = "#1C1410";

type Props = {
  locale: AppLocale;
  playing: boolean;
  canTogglePlayback: boolean;
  musicRepeatMode: MusicRepeatMode;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onToggleRepeatOne: () => void;
  onToggleRepeatAll: () => void;
};

export function MusicHomeTransportButtonRow({
  locale,
  playing,
  canTogglePlayback,
  musicRepeatMode,
  onPrev,
  onNext,
  onTogglePlay,
  onToggleRepeatOne,
  onToggleRepeatAll,
}: Props) {
  const oneOn = musicRepeatMode === "one";
  const allOn = musicRepeatMode === "all";

  return (
    <ShellSwipeExclude style={styles.transport}>
      <Pressable
        testID="music-repeat-one"
        onPress={onToggleRepeatOne}
        hitSlop={8}
        style={({ pressed }) => [
          styles.loopBtn,
          oneOn && styles.loopBtnOn,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: oneOn }}
        accessibilityLabel={
          oneOn
            ? resolveUiText(locale, "单曲循环已开启", "Repeat one on")
            : resolveUiText(locale, "单曲循环已关闭", "Repeat one off")
        }
      >
        <MusicRepeatOneIcon size={tm.loopIconSize} color={oneOn ? INK : MUTED} />
      </Pressable>

      <View style={styles.transportMain}>
        <Pressable
          onPress={onPrev}
          hitSlop={8}
          style={({ pressed }) => [styles.transportBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={musicCopy.prev}
        >
          <MaterialIcons name="skip-previous" size={tm.skipIconSize} color={INK} />
        </Pressable>
        <Pressable
          onPress={onTogglePlay}
          hitSlop={8}
          style={({ pressed }) => [
            styles.playBtn,
            playing && styles.playBtnPlaying,
            !canTogglePlayback && styles.playBtnDisabled,
            pressed && canTogglePlayback && styles.playBtnPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={playing ? musicCopy.pause : musicCopy.play}
          accessibilityState={{ disabled: !canTogglePlayback, selected: playing }}
          disabled={!canTogglePlayback}
        >
          <MaterialIcons
            name={playing ? "pause" : "play-arrow"}
            size={tm.playIconSize}
            color={ON_PLAY}
            style={playing ? undefined : styles.playIcon}
          />
        </Pressable>
        <Pressable
          onPress={onNext}
          hitSlop={8}
          style={({ pressed }) => [styles.transportBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={musicCopy.next}
        >
          <MaterialIcons name="skip-next" size={tm.skipIconSize} color={INK} />
        </Pressable>
      </View>

      <Pressable
        testID="music-repeat-all"
        onPress={onToggleRepeatAll}
        hitSlop={8}
        style={({ pressed }) => [
          styles.loopBtn,
          allOn && styles.loopBtnOn,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected: allOn }}
        accessibilityLabel={
          allOn
            ? resolveUiText(locale, "全部循环已开启", "Repeat all on")
            : resolveUiText(locale, "全部循环已关闭", "Repeat all off")
        }
      >
        <MusicRepeatAllIcon size={tm.loopIconSize} color={allOn ? INK : MUTED} />
      </Pressable>
    </ShellSwipeExclude>
  );
}
