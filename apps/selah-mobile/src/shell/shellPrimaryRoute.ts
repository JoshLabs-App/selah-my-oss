/** Routes where the home hamburger menu is shown. */
export function isHomeNatureRoute(pathname: string): boolean {
  const p = pathname.replace(/\/$/, "") || "/";
  return p === "/" || p === "/index" || p.endsWith("/index");
}
