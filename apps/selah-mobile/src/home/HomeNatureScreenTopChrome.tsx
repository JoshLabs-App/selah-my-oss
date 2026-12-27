import { Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { EdgeInsets } from "react-native-safe-area-context";
import { useMusicPlayback } from "../music/MusicPlaybackContext";
import { resolveUiText } from "../i18n/site-copy";
import { useLocale } from "../i18n/LocaleProvider";
import { SHELL_TAB_BAR_ICON } from "../shell/shellChromeIcons";
import { homeNatureScreenStyles as styles } from "./homeNatureScreenStyles";

type Props = {
  insets: EdgeInsets;
};

export function HomeNatureScreenTopChrome({ insets }: Props) {
  const { locale } = useLocale();
  const { sleepTimerMinutes, setSleepTimerMinutes } = useMusicPlayback();
  const iconColor = SHELL_TAB_BAR_ICON;

  const cycleSleep = () => {
    const next =
      sleepTimerMinutes === 30 ? 60 : sleepTimerMinutes === 60 ? 0 : 30;
    setSleepTimerMinutes(next);
    void Haptics.selectionAsync();
  };

  const sleepOn = sleepTimerMinutes === 30 || sleepTimerMinutes === 60;
  const sleepBadge = sleepOn ? `${sleepTimerMinutes}m` : null;
  const sleepAria = sleepOn
    ? resolveUiText(
        locale,
        `睡眠定时 ${sleepTimerMinutes} 分钟后自动关闭，点按切换`,
        `Sleep timer ${sleepTimerMinutes}m, tap to change`,
      )
    : resolveUiText(locale, "睡眠定时", "Sleep timer");

  return (
    <View
      style={[
        styles.topChrome,
        {
          top: insets.top + 6,
          right: Math.max(insets.right, 8),
        },
      ]}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={cycleSleep}
        hitSlop={8}
        style={({ pressed }) => [
          styles.settingsBtn,
          styles.quickControlTimerChip,
          sleepOn && styles.ambientChipSelected,
          pressed ? styles.ambientChipPressed : null,
        ]}
        accessibilityRole="button"
        accessibilityLabel={sleepAria}
        accessibilityState={{ selected: sleepOn }}
      >
        <MaterialCommunityIcons
          name="timer"
          size={28}
          color={iconColor}
          style={sleepOn ? styles.ambientIconSelectedGlow : undefined}
        />
        {sleepBadge ? (
          <View style={styles.quickControlTimerBadge} pointerEvents="none">
            <Text style={styles.quickControlTimerBadgeText}>{sleepBadge}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
