import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState, useSyncExternalStore } from "react";
import { NativeModules, Platform, StyleSheet, View } from "react-native";
import { AppLogoSplash } from "../src/shell/AppLogoSplash";
import { ShellErrorBoundary } from "../src/shell/ShellErrorBoundary";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MemberAuthProvider } from "../src/auth/MemberAuthProvider";
import { LocaleProvider } from "../src/i18n/LocaleProvider";
import { MusicPlaybackProvider } from "../src/music/MusicPlaybackContext";
import { clearStaleNavigationState } from "../src/shell/clearStaleNavigationState";
import { ShellInsetClock } from "../src/shell/ShellInsetClock";
import { ShellMenuButton } from "../src/shell/ShellMenuButton";
import { ShellNavDrawer } from "../src/shell/ShellNavDrawer";
import { AppUsageTimeBridge } from "../src/shell/AppUsageTimeBridge";
import { ShellNavMenuProvider } from "../src/shell/ShellNavMenuContext";
import { TelemetryProvider } from "../src/telemetry/TelemetryProvider";
import { installAndroidNotoTextDefaults } from "../src/fonts/installAndroidNotoTextDefaults";
import { useAndroidNotoFonts } from "../src/fonts/useAndroidNotoFonts";
import { theme } from "../src/theme";
import { useAndroidImmersiveSystemBars } from "../src/shell/useAndroidImmersiveSystemBars";
import { logStartupTiming } from "../src/debug/startupTiming";
import { DevBuildStamp } from "../src/shell/DevBuildStamp";
import { PreviewOtaReloadBridge } from "../src/shell/PreviewOtaReloadBridge";
import {
  installIosMusicBackgroundQuarantine,
  isIosMusicBackgroundMinimal,
  subscribeIosMusicBackgroundMinimal,
} from "../src/audio/iosMusicBackgroundQuarantine";
import { ensurePrimaryNatureLakeVideoReady } from "../src/media/natureSceneReadiness";

function AndroidImmersiveSystemBars({ enabled }: { enabled: boolean }) {
  useAndroidImmersiveSystemBars(enabled);
  return null;
}

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

let androidFontSizeGuardInstalled = false;

function installAndroidFontSizeGuard() {
  if (Platform.OS !== "android" || androidFontSizeGuardInstalled) return;
  androidFontSizeGuardInstalled = true;
  StyleSheet.setStyleAttributePreprocessor?.("fontSize", (value) => {
    if (typeof value === "number" && value <= 0) return 1;
    return value;
  });
}

export default function RootLayout() {
  const fontsReady = useAndroidNotoFonts();
  const [shellFeaturesReady, setShellFeaturesReady] = useState(false);
  const appReady = fontsReady;
  const musicBgMinimal = useSyncExternalStore(
    subscribeIosMusicBackgroundMinimal,
    isIosMusicBackgroundMinimal,
    () => false,
  );

  useEffect(() => {
    logStartupTiming("root", "mounted");
  }, []);

  useEffect(() => installIosMusicBackgroundQuarantine(), []);

  useEffect(() => {
    void ensurePrimaryNatureLakeVideoReady();
  }, []);

  useEffect(() => {
    if (!__DEV__) return;
    const hideDevRefreshingBanner = () => {
      try {
        const mod = NativeModules.DevLoadingView as { hide?: () => void } | undefined;
        mod?.hide?.();
      } catch {
        /* ignore */
      }
    };
    hideDevRefreshingBanner();
    const t1 = setTimeout(hideDevRefreshingBanner, 400);
    const t2 = setTimeout(hideDevRefreshingBanner, 1600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const task = setTimeout(() => {
      void clearStaleNavigationState();
    }, 0);
    return () => clearTimeout(task);
  }, []);

  useEffect(() => {
    installAndroidNotoTextDefaults();
    installAndroidFontSizeGuard();
  }, []);

  useEffect(() => {
    const task = setTimeout(() => setShellFeaturesReady(true), 900);
    return () => clearTimeout(task);
  }, []);

  return (
    <SafeAreaProvider>
      <ShellErrorBoundary>
        <MusicPlaybackProvider>
          <LocaleProvider>
            <MemberAuthProvider>
              <TelemetryProvider>
                <ShellNavMenuProvider>
                  {appReady ? (
                    musicBgMinimal ? (
                      <View style={{ flex: 1, backgroundColor: "#000" }} />
                    ) : (
                      <>
                        <AndroidImmersiveSystemBars enabled={appReady} />
                        <StatusBar style="dark" />
                        <Stack
                          screenOptions={{
                            contentStyle: { flex: 1, backgroundColor: theme.canvas },
                          }}
                        >
                          <Stack.Screen
                            name="(tabs)"
                            options={{
                              headerShown: false,
                              contentStyle: { flex: 1, backgroundColor: "transparent" },
                            }}
                          />
                          <Stack.Screen
                            name="register"
                            options={{
                              headerShown: false,
                              animation: "slide_from_right",
                              contentStyle: { flex: 1, backgroundColor: "transparent" },
                            }}
                          />
                          <Stack.Screen
                            name="login"
                            options={{
                              headerShown: false,
                              animation: "slide_from_right",
                              contentStyle: { flex: 1, backgroundColor: "transparent" },
                            }}
                          />
                        </Stack>
                        <DevBuildStamp />
                        <PreviewOtaReloadBridge />
                        {shellFeaturesReady ? (
                          <>
                            <ShellMenuButton />
                            <ShellInsetClock />
                            <AppUsageTimeBridge />
                            <ShellNavDrawer />
                          </>
                        ) : null}
                      </>
                    )
                  ) : (
                    <AppLogoSplash />
                  )}
                </ShellNavMenuProvider>
              </TelemetryProvider>
            </MemberAuthProvider>
          </LocaleProvider>
        </MusicPlaybackProvider>
      </ShellErrorBoundary>
    </SafeAreaProvider>
  );
}
