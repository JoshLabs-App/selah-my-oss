function isOAuthCallbackPath(path: string): boolean {
  const raw = path.trim();
  if (!raw) return false;
  if (raw.startsWith("askbible://auth/callback") || raw.startsWith("askbible://auth/mobile-callback")) {
    return true;
  }
  const normalized = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  return (
    normalized.startsWith("auth/callback") ||
    normalized.startsWith("/auth/callback") ||
    normalized.startsWith("auth/mobile-callback") ||
    normalized.startsWith("/auth/mobile-callback") ||
    normalized.includes("/auth/callback") ||
    normalized.includes("/auth/mobile-callback")
  );
}

function isBareAppDeepLink(path: string): boolean {
  const trimmed = path.trim();
  if (!trimmed) return true;
  return /^askbible:\/?\/?$/i.test(trimmed);
}

function isUnmappedAppDeepLink(path: string): boolean {
  return /^askbible:/i.test(path.trim());
}

export function redirectSystemPath({
  path,
}: {
  path: string;
  initial: boolean;
}): string {
  try {
    if (isOAuthCallbackPath(path)) return "/";
    if (isBareAppDeepLink(path)) return "/";
    if (path.includes("/welcome")) return "/";
    if (isUnmappedAppDeepLink(path)) return "/";
  } catch {
    // keep path
  }
  return path;
}
