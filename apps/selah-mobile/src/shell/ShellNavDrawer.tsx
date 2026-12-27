import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useSyncExternalStore } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { resolveUiText } from "../i18n/site-copy";
import {
  getMemberRegisterEnabled,
  subscribeMemberRegisterEnabled,
} from "../auth/member-register-enabled";
import { useMemberAuth } from "../auth/MemberAuthProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { ShellNavDrawerScrollBody } from "./ShellNavDrawerScrollBody";
import { shellNavDrawerWidth } from "./shellNavDrawerConstants";
import { shellNavDrawerStyles as styles } from "./shellNavDrawerStyles";
import { useShellNavDrawerAnimation } from "./useShellNavDrawerAnimation";
import { useShellNavDrawerMenuActions } from "./useShellNavDrawerMenuActions";
import { getMobileAppVersionLabel } from "./mobileAppVersion";
import { useShellNavMenu } from "./ShellNavMenuContext";
import { useShellSwipeSuspend } from "./useShellSwipeSuspend";

export function ShellNavDrawer() {
  const insets = useSafeAreaInsets();
  const { locale, setLocale, t } = useLocale();
  const { open, closeMenu } = useShellNavMenu();
  useShellSwipeSuspend(open);

  const memberAuthEnabled = useSyncExternalStore(
    subscribeMemberRegisterEnabled,
    getMemberRegisterEnabled,
    getMemberRegisterEnabled,
  );
  const { user, signOut, deleteAccount } = useMemberAuth();

  const panelW = shellNavDrawerWidth();
  const { slideX, backdropOpacity, visible } = useShellNavDrawerAnimation(open, panelW);
  const { localeSwitching, handleLocaleChange, confirmDeleteAccount } =
    useShellNavDrawerMenuActions({
      locale,
      setLocale,
      closeMenu,
      deleteAccount,
      t,
    });

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={closeMenu}>
      <View style={styles.root}>
        <Animated.View pointerEvents={open ? "auto" : "none"} style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu} accessibilityLabel={t("chrome.closeNavMenu")} />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            {
              width: panelW,
              transform: [{ translateX: slideX }],
            },
          ]}
        >
          <View style={styles.drawerBg}>
            <View
              style={[
                styles.drawerContent,
                {
                  paddingTop: Math.max(insets.top, 12),
                  paddingBottom: Math.max(insets.bottom, 16),
                  paddingLeft: Math.max(insets.left, 14),
                  paddingRight: Math.max(insets.right, 14),
                },
              ]}
            >
              <View style={styles.header}>
                <Text style={styles.title}>{resolveUiText(locale, "用户菜单", "User menu")}</Text>
                <Pressable
                  onPress={closeMenu}
                  hitSlop={8}
                  style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t("chrome.closeNavMenu")}
                >
                  <MaterialIcons name="close" size={22} color="#FFFFFF" />
                </Pressable>
              </View>

              <ShellNavDrawerScrollBody
                locale={locale}
                closeMenu={closeMenu}
                memberAuthEnabled={memberAuthEnabled}
                user={user}
                signOut={signOut}
                confirmDeleteAccount={confirmDeleteAccount}
                handleLocaleChange={handleLocaleChange}
                localeSwitching={localeSwitching}
              />
              <Text style={styles.versionFooter} accessibilityRole="text">
                {getMobileAppVersionLabel()}
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
