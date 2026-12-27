import { StyleSheet } from "react-native";
import { parchmentSans } from "../fonts/parchmentType";
import { SPLASH_BACKGROUND } from "./splash-branding.generated";

export const shellNavDrawerLayoutStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  drawer: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: SPLASH_BACKGROUND,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: "rgba(255, 255, 255, 0.22)",
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 16,
    overflow: "hidden",
  },
  drawerBg: {
    flex: 1,
    backgroundColor: SPLASH_BACKGROUND,
  },
  drawerContent: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 6,
    paddingBottom: 10,
  },
  title: {
    flex: 1,
    fontSize: 14,
    ...parchmentSans(600),
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "rgba(255, 255, 255, 0.78)",
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  closeBtnPressed: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  scroll: {
    flex: 1,
  },
  compactGap: {
    height: 4,
  },
  sectionLabelCompact: {
    fontSize: 11,
    ...parchmentSans(600),
    letterSpacing: 0.35,
    textTransform: "uppercase",
    color: "rgba(255, 255, 255, 0.62)",
    marginBottom: 4,
    paddingHorizontal: 2,
  },
  poolSelectTrigger: {
    minHeight: 32,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.28)",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  poolSelectTriggerPressed: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
  },
  poolSelectLabel: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.78)",
  },
  poolSelectValueWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  poolSelectValue: {
    fontSize: 13,
    color: "#FFFFFF",
    ...parchmentSans(600),
  },
  poolSelectOptions: {
    marginTop: 4,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.28)",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    overflow: "hidden",
  },
  poolSelectOption: {
    minHeight: 30,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255, 255, 255, 0.16)",
  },
  poolSelectOptionActive: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
  poolSelectOptionText: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.88)",
  },
  poolSelectOptionTextActive: {
    color: "#FFFFFF",
    ...parchmentSans(600),
  },
  poolSelectOptionGroup: {
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 2,
  },
  poolSelectOptionGroupText: {
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: "rgba(255, 255, 255, 0.62)",
    ...parchmentSans(600),
  },
  poolSelectOptionIndent: {
    paddingLeft: 18,
  },
});
