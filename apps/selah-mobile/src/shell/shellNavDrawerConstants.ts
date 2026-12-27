import { Dimensions, Easing } from "react-native";

export const DRAWER_ANIM_MS = 300;
export const DRAWER_EASING = Easing.out(Easing.cubic);

export function shellNavDrawerWidth(): number {
  const w = Dimensions.get("window").width;
  return Math.round(w * 0.8);
}
