import { canvasTheme } from "./shell/canvasTheme";

export const theme = {
  canvas: canvasTheme.canvas,
  surface: canvasTheme.surfaceSolid,
  ink: canvasTheme.ink,
  muted: canvasTheme.muted,
  border: canvasTheme.border,
  sand: canvasTheme.accent,
  appLight: canvasTheme.surface,
  appDark: canvasTheme.canvas,
} as const;
