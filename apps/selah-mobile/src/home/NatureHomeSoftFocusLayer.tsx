import { BlurView } from "expo-blur";
import { Image, Platform, StyleSheet, View } from "react-native";
import { blurIntensityFromPx, type NatureSoftFocusPrefs } from "./natureHomePrefs";
import type { CoverLayerFrame } from "./fullBleedCoverVideoShared";

type BlurLayerProps = {
  blurPx: number;
  posterUri?: string;
  style?: object;
  /** 与视频同几何：竖屏贴左 cover，横屏满屏 cover */
  coverLayout?: CoverLayerFrame | null;
  viewportWidth?: number;
  viewportHeight?: number;
};

/** Android 无法对 Surface 视频做 backdrop-blur；用场景静帧 + 高斯模糊模拟磨砂 */
function AndroidPosterFrostBlur({
  blurPx,
  posterUri,
  style,
  coverLayout,
  viewportWidth,
  viewportHeight,
}: Required<Pick<BlurLayerProps, "blurPx" | "posterUri">> & {
  style?: object;
  coverLayout?: CoverLayerFrame | null;
  viewportWidth?: number;
  viewportHeight?: number;
}) {
  // Android 上 BlurView 常表现为偏灰遮罩；改为海报本身高斯模糊，确保是“真实模糊”。
  const blurRadius = Math.max(3, Math.round(blurPx * 1.1));
  const heavy = blurPx > 12;
  const veilColor = heavy ? "rgba(245,240,232,0.14)" : "rgba(245,240,232,0.08)";
  const useCoverLayout =
    coverLayout != null && viewportWidth != null && viewportHeight != null;

  return (
    <View style={[StyleSheet.absoluteFill, style]}>
      {useCoverLayout ? (
        <View
          style={[
            styles.clipViewport,
            { width: viewportWidth, height: viewportHeight },
          ]}
          pointerEvents="none"
        >
          <Image
            source={{ uri: posterUri }}
            style={{
              position: "absolute",
              left: coverLayout.left,
              top: coverLayout.top,
              width: coverLayout.width,
              height: coverLayout.height,
            }}
            resizeMode="cover"
            blurRadius={blurRadius}
          />
        </View>
      ) : (
        <Image
          source={{ uri: posterUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          blurRadius={blurRadius}
        />
      )}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: veilColor }]} />
    </View>
  );
}

/** 无海报时的 Android 兜底：浅色磨砂（避免 `tint=dark` 像单纯压暗） */
function AndroidFrostScrimFallback({ blurPx, style }: { blurPx: number; style?: object }) {
  const heavy = blurPx > 12;
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        style,
        { backgroundColor: heavy ? "rgba(245, 240, 232, 0.42)" : "rgba(245, 240, 232, 0.24)" },
      ]}
    />
  );
}

/** 与设置菜单背板、首页视频区共用；iOS 仍用系统 backdrop blur */
export function NatureHomeBlurBackdrop({
  blurPx,
  posterUri,
  style,
  coverLayout,
  viewportWidth,
  viewportHeight,
}: BlurLayerProps) {
  if (blurPx <= 0.02) return null;
  const intensity = blurIntensityFromPx(blurPx);
  if (intensity <= 0) return null;

  const trimmedPoster = posterUri?.trim() ?? "";
  if (Platform.OS === "android") {
    if (trimmedPoster) {
      return (
        <AndroidPosterFrostBlur
          blurPx={blurPx}
          posterUri={trimmedPoster}
          style={style}
          coverLayout={coverLayout}
          viewportWidth={viewportWidth}
          viewportHeight={viewportHeight}
        />
      );
    }
    return <AndroidFrostScrimFallback blurPx={blurPx} style={style} />;
  }

  return (
    <BlurView
      tint="dark"
      intensity={intensity}
      style={[StyleSheet.absoluteFill, style]}
    />
  );
}

type SoftFocusLayerProps = {
  prefs: NatureSoftFocusPrefs | null;
  posterUri?: string;
  coverLayout?: CoverLayerFrame | null;
  viewportWidth?: number;
  viewportHeight?: number;
};

/**
 * 全屏叠在视频舞台上（与网站 `backdrop-filter` 层同位），不盖住经文 / 壳层图标。
 */
export function NatureHomeSoftFocusLayer({
  prefs,
  posterUri,
  coverLayout,
  viewportWidth,
  viewportHeight,
}: SoftFocusLayerProps) {
  if (!prefs) return null;

  const showBlur = prefs.blurPx > 0.02;
  if (!showBlur) return null;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.stack]}>
      {showBlur ? (
        <NatureHomeBlurBackdrop
          blurPx={prefs.blurPx}
          posterUri={posterUri}
          coverLayout={coverLayout}
          viewportWidth={viewportWidth}
          viewportHeight={viewportHeight}
        />
      ) : null}
    </View>
  );
}

/** 设置面板背板（Android）：与视频区同款海报磨砂 */
export function NatureHomeSettingsMenuBackdrop({
  blurPx,
  posterUri,
  coverLayout,
  viewportWidth,
  viewportHeight,
}: {
  blurPx: number;
  posterUri?: string;
  coverLayout?: CoverLayerFrame | null;
  viewportWidth?: number;
  viewportHeight?: number;
}) {
  if (Platform.OS !== "android" || blurPx <= 0.02) return null;
  return (
    <NatureHomeBlurBackdrop
      blurPx={blurPx}
      posterUri={posterUri}
      coverLayout={coverLayout}
      viewportWidth={viewportWidth}
      viewportHeight={viewportHeight}
    />
  );
}

const styles = StyleSheet.create({
  stack: { zIndex: 8 },
  clipViewport: {
    position: "absolute",
    left: 0,
    top: 0,
    overflow: "hidden",
  },
});
