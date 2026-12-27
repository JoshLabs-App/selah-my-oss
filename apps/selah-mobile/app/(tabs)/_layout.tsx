import { Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { canvasTheme } from "../../src/shell/canvasTheme";
import { ShellSwipeNavView } from "../../src/shell/ShellSwipeNavView";
import { SHELL_TABS_SCREEN_OPTIONS } from "../../src/shell/shellLayout";
import { ShellTabBarBottomScrimLayer } from "../../src/shell/ShellTabBarBottomScrimLayer";
import { ShellTabBarCapture, ShellTabBarPortal } from "../../src/shell/ShellTabBar";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function TabsLayout() {
  return (
    <View style={styles.root}>
      <ShellSwipeNavView>
        <Tabs
          initialRouteName="index"
          tabBar={(props) => <ShellTabBarCapture {...props} />}
          screenOptions={SHELL_TABS_SCREEN_OPTIONS}
        >
          <Tabs.Screen name="index" options={{ lazy: false, freezeOnBlur: false }} />
          <Tabs.Screen name="music" options={{ freezeOnBlur: true }} />
        </Tabs>
      </ShellSwipeNavView>
      <View style={styles.tabBarHost} pointerEvents="box-none">
        <ShellTabBarBottomScrimLayer />
        <ShellTabBarPortal />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: canvasTheme.canvas,
    overflow: Platform.OS === "android" ? "visible" : "hidden",
  },
  tabBarHost: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 0,
    backgroundColor: "transparent",
  },
});
