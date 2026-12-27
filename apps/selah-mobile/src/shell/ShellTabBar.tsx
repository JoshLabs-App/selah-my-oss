import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { Platform, Pressable, View } from "react-native";
import {
  getTabBarPortalProps,
  setTabBarPortalProps,
  subscribeTabBarPortal,
} from "./shellTabBarPortalStore";
import {
  getHomeAutoHideChrome,
  getHomeLandscapeImmersive,
  subscribeHomeLandscapeImmersive,
} from "../home/homeLandscapeImmersive";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getMusicAutoHideChrome,
  subscribeMusicAutoHideChrome,
} from "../music/musicAutoHideChrome";
import { trackTelemetry } from "../telemetry/client";
import { tabIcon, tabLabel, tabTelemetryName } from "./shellTabBarHelpers";
import { ShellMusicPlayFab } from "./ShellMusicPlayFab";
import { shellTabBarStyles as styles } from "./shellTabBarStyles";

export function ShellTabBarCapture(props: BottomTabBarProps) {
  useLayoutEffect(() => {
    setTabBarPortalProps(props);
  });
  return null;
}

export function ShellTabBarPortal() {
  const props = useSyncExternalStore(
    subscribeTabBarPortal,
    getTabBarPortalProps,
    getTabBarPortalProps,
  );
  if (!props) return null;
  return <ShellTabBar {...props} />;
}

export function ShellTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const onHomeTab = state.routes[state.index]?.name === "index";
  const homeLandscapeImmersive = useSyncExternalStore(
    subscribeHomeLandscapeImmersive,
    getHomeLandscapeImmersive,
    getHomeLandscapeImmersive,
  );
  const homeAutoHideChrome = useSyncExternalStore(
    subscribeHomeLandscapeImmersive,
    getHomeAutoHideChrome,
    getHomeAutoHideChrome,
  );
  const hideForHomeLandscape = onHomeTab && (homeLandscapeImmersive || homeAutoHideChrome);
  const musicAutoHideChrome = useSyncExternalStore(
    subscribeMusicAutoHideChrome,
    getMusicAutoHideChrome,
    getMusicAutoHideChrome,
  );
  const onMusicTab = state.routes[state.index]?.name === "music";
  const hideForMusicScene = onMusicTab && musicAutoHideChrome;
  const leftRoutes = state.routes.filter((r) => r.name === "index");
  const rightRoutes = state.routes.filter((r) => r.name === "music");

  const renderTab = (routeName: string, routeKey: string, isFocused: boolean) => (
    <Pressable
      key={routeKey}
      onPress={() => {
        const pressEvent = navigation.emit({
          type: "tabPress",
          target: routeKey,
          canPreventDefault: true,
        });
        if (pressEvent.defaultPrevented) return;
        const tab = tabTelemetryName(routeName);
        if (tab) trackTelemetry("tab_select", { tab });
        if ("jumpTo" in navigation && typeof navigation.jumpTo === "function") {
          navigation.jumpTo(routeName);
          return;
        }
        navigation.navigate(routeName);
      }}
      onLongPress={() => {
        navigation.emit({ type: "tabLongPress", target: routeKey });
      }}
      style={({ pressed }) => [styles.tabBtn, pressed && styles.tabBtnPressed]}
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={tabLabel(routeName)}
    >
      {tabIcon(routeName, isFocused)}
    </Pressable>
  );

  if (hideForHomeLandscape || hideForMusicScene) return null;

  return (
    <View
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 8) }]}
      {...(Platform.OS === "android"
        ? {
            elevation: 0,
            backgroundColor: "transparent",
            collapsable: false,
          }
        : {})}
      pointerEvents="box-none"
    >
      <View style={styles.row}>
        <View style={[styles.side, styles.sideLeft]}>
          {leftRoutes.map((route) => {
            const i = state.routes.findIndex((r) => r.key === route.key);
            return renderTab(route.name, route.key, state.index === i);
          })}
        </View>

        <ShellMusicPlayFab />

        <View style={[styles.side, styles.sideRight]}>
          {rightRoutes.map((route) => {
            const i = state.routes.findIndex((r) => r.key === route.key);
            return renderTab(route.name, route.key, state.index === i);
          })}
        </View>
      </View>
    </View>
  );
}
