import { Pressable } from "react-native";
import { t } from "../i18n/site-copy";
import { homeNatureScreenStyles as styles } from "./homeNatureScreenStyles";

type Props = {
  autoImmersive: boolean;
  enabled: boolean;
  onInteraction: () => void;
};

/** 场景首页点空白：显隐顶/底控件与底栏。横屏时经文与图标互斥切换。 */
export function HomeNatureScreenInteractionLayer({
  autoImmersive,
  enabled,
  onInteraction,
}: Props) {
  if (!enabled) return null;

  return (
    <Pressable
      style={autoImmersive ? styles.autoImmersiveBackdrop : styles.sceneMusicTapSurface}
      onPress={onInteraction}
      accessibilityRole="button"
      accessibilityLabel={t("nature.homeBackdropTapAria")}
    />
  );
}
