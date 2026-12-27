import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { canvasTheme } from "../shell/canvasTheme";

type Props = {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

export function AuthScreenLayout({ children, contentStyle }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: canvasTheme.canvas }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 24,
          }}
        >
          <View style={[{ width: "100%", alignSelf: "center", maxWidth: 420 }, contentStyle]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
