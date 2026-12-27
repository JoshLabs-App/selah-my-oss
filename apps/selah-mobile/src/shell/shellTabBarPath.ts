/** Home / music tabs never use bottom parchment scrim. */
export function isShellVideoStageTabRoute(routeName: string | undefined): boolean {
  return routeName === "index" || routeName === "music";
}

export function shouldShowParchmentTabBarScrim(_routeName: string | undefined): boolean {
  return false;
}

export function shouldHideShellTabBarPathname(_pathname: string): boolean {
  return false;
}
