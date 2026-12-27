import { isMobileBundledOnly } from "./mobileBundledOnly";
import { getAskBibleBaseUrl } from "./askbibleBaseUrl";

function isAskBibleMeBaseUrl(baseUrl: string): boolean {
  try {
    const host = new URL(baseUrl.replace(/\/$/, "") || baseUrl).hostname.toLowerCase();
    return host === "askbible.me" || host.endsWith(".askbible.me");
  } catch {
    return /askbible\.me/i.test(baseUrl);
  }
}

/** Nature scene remote asset root; empty when bundled-only or primary is askbible.me. */
export function getNatureRemoteAssetBaseUrl(): string {
  if (isMobileBundledOnly()) return "";
  const primary = getAskBibleBaseUrl().replace(/\/$/, "");
  if (!primary || isAskBibleMeBaseUrl(primary)) return "";
  return primary;
}
