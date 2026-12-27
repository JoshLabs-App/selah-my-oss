import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet } from "react-native";
import { localizeZhText } from "../i18n/site-copy";
import type { AppLocale } from "../i18n/config";
import { ShellSwipeExclude } from "../shell/ShellSwipeExclude";
import { SPLASH_BACKGROUND as LOGO_COLOR } from "../shell/splash-branding.generated";
import { musicAlbumIconName, musicAlbumShortLabel } from "./musicAlbumCatalog";

type Props = {
  locale: AppLocale;
  album: string;
  albumNames: string[];
  albumCounts: Record<string, number>;
  onSelectAlbum: (album: string) => void;
};

export function MusicHomeAlbumPicker({
  locale,
  album,
  albumNames,
  albumCounts,
  onSelectAlbum,
}: Props) {
  return (
    <ShellSwipeExclude style={styles.albumRow}>
      {albumNames.map((albumName) => {
        const selected = albumName === album;
        const count = albumCounts[albumName] ?? 0;
        const empty = count <= 0;
        const label = musicAlbumShortLabel(albumName);
        const color = selected
          ? LOGO_COLOR
          : empty
            ? "rgba(255,255,255,0.34)"
            : "rgba(255,255,255,0.78)";
        return (
          <Pressable
            key={albumName}
            onPress={() => onSelectAlbum(albumName)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.albumBtn,
              empty && styles.albumBtnEmpty,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${localizeZhText(locale, label)}（${count}）`}
          >
            <MaterialIcons name={musicAlbumIconName(albumName)} size={36} color={color} />
          </Pressable>
        );
      })}
    </ShellSwipeExclude>
  );
}

const styles = StyleSheet.create({
  albumRow: {
    width: "100%",
    marginTop: -4,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    zIndex: 6,
  },
  albumBtn: {
    minWidth: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    paddingVertical: 4,
  },
  albumBtnEmpty: {
    opacity: 0.72,
  },
  pressed: { opacity: 0.65 },
});
