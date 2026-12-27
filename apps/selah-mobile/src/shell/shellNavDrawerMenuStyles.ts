import { Platform, StyleSheet } from "react-native";
import { parchmentSans } from "../fonts/parchmentType";
import { SPLASH_BACKGROUND } from "./splash-branding.generated";

export const shellNavDrawerMenuStyles = StyleSheet.create({
  sectionLabel: {
    fontSize: 11,
    ...parchmentSans(600),
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "rgba(255, 255, 255, 0.62)",
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  languageHint: {
    fontSize: 11,
    lineHeight: 16,
    color: "rgba(255, 255, 255, 0.62)",
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionDivider: {
    marginTop: 8,
    marginBottom: 10,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
  row: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 2,
  },
  rowInline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  localeInlineGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  localeInlineChip: {
    paddingHorizontal: 10,
    minHeight: 32,
    // 安卓窄抽屉里 flex 挤压会把「简体/繁体」裁成单字（两汉字 + 左右 padding）
    minWidth: 52,
    flexShrink: 0,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.35)",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  localeInlineChipActive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
  },
  localeInlineLabel: {
    fontSize: 12,
    lineHeight: 16,
    color: "rgba(255, 255, 255, 0.88)",
    ...parchmentSans(600),
    textAlign: "center",
    ...Platform.select({
      android: { includeFontPadding: false },
      default: {},
    }),
  },
  localeInlineLabelActive: {
    color: SPLASH_BACKGROUND,
  },
  rowSelected: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.22)",
  },
  rowPressed: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  rowText: {
    fontSize: 16,
    lineHeight: 22,
    color: "#FFFFFF",
  },
  rowTextInline: {
    flexShrink: 1,
    paddingRight: 8,
  },
  rowQuiet: {
    marginTop: 10,
    paddingVertical: 6,
  },
  rowTextQuiet: {
    fontSize: 12,
    lineHeight: 17,
    color: "rgba(255, 255, 255, 0.55)",
  },
  rowDetail: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
    color: "rgba(255, 255, 255, 0.7)",
  },
  rowDetailInline: {
    marginTop: 0,
    flexShrink: 0,
    textAlign: "right",
  },
  rowDetailSelected: {
    color: "#FFFFFF",
    ...parchmentSans(500),
  },
  versionFooter: {
    marginTop: 8,
    paddingHorizontal: 4,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: "rgba(255, 255, 255, 0.55)",
    textAlign: "center",
  },
  holdTimeBlock: {
    marginTop: 6,
  },
  holdTimeHint: {
    fontSize: 11,
    lineHeight: 16,
    color: "rgba(255, 255, 255, 0.7)",
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  holdTimeChoicesWrap: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 4,
  },
  holdTimeChoice: {
    flex: 1,
    minHeight: 32,
    minWidth: 0,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.28)",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    paddingHorizontal: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  holdTimeChoiceActive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
  },
  holdTimeChoiceText: {
    fontSize: 12,
    lineHeight: 16,
    color: "rgba(255, 255, 255, 0.88)",
    ...parchmentSans(600),
  },
  holdTimeChoiceTextActive: {
    color: SPLASH_BACKGROUND,
  },
});
