/**
 * CoinGecko allowlist: `/coins/{id}` and known top-50 contract lookups only.
 * `/coins/markets` and every other list/search/chart endpoint are blocked.
 */

import {
  isTop50CoinId,
  top50IdForGeckoContract,
} from "@/lib/top-50-coins";

const COINGECKO_HOST_RE = /(?:^|\.)(?:api|pro-api)\.coingecko\.com$/i;

export function geckoApiPathFromUrlOrPath(urlOrPath: string): string | null {
  const raw = urlOrPath.trim();
  if (!raw) return null;

  if (!/^https?:\/\//i.test(raw)) {
    const path = (raw.startsWith("/") ? raw : `/${raw}`).split("?")[0]?.split("#")[0] ?? raw;
    // Relative paths are CoinGecko only when they look like API v3 routes.
    if (
      /^\/(coins|search|simple|exchanges|derivatives|nfts|global|asset_platforms|exchange_rates|indexes)(\/|$)/i.test(
        path,
      )
    ) {
      return path;
    }
    return null;
  }

  try {
    const u = new URL(raw);
    if (!COINGECKO_HOST_RE.test(u.hostname)) return null;
    return u.pathname.replace(/^\/api\/v3/i, "") || "/";
  } catch {
    return null;
  }
}

export type CoinGeckoAllowResult =
  | { allow: true; kind: "coin"; id: string }
  | { allow: true; kind: "contract"; platform: string; address: string; id: string }
  | { allow: false; reason: string };

export function classifyCoinGeckoRequest(urlOrPath: string): CoinGeckoAllowResult {
  const path = geckoApiPathFromUrlOrPath(urlOrPath);
  if (!path) {
    return { allow: false, reason: "not-coingecko" };
  }

  const normalized = path.replace(/\/+$/, "") || "/";

  if (/(?:^|\/)coins\/markets(?:\/|$)/i.test(normalized)) {
    return { allow: false, reason: "coins/markets" };
  }

  const contract = normalized.match(/^\/coins\/([^/]+)\/contract\/([^/]+)$/i);
  if (contract) {
    const platform = decodeURIComponent(contract[1] ?? "");
    const address = decodeURIComponent(contract[2] ?? "");
    const id = top50IdForGeckoContract(platform, address);
    if (!id) {
      return { allow: false, reason: "contract-not-top-50" };
    }
    return { allow: true, kind: "contract", platform, address, id };
  }

  const coin = normalized.match(/^\/coins\/([^/]+)$/i);
  if (coin) {
    const id = decodeURIComponent(coin[1] ?? "").trim().toLowerCase();
    if (!id || id === "list" || id === "markets" || id === "categories") {
      return { allow: false, reason: `list-endpoint:${id || "coins"}` };
    }
    if (!isTop50CoinId(id)) {
      return { allow: false, reason: "coin-not-top-50" };
    }
    return { allow: true, kind: "coin", id };
  }

  return { allow: false, reason: `blocked-endpoint:${normalized}` };
}

export function isAllowedCoinGeckoRequest(urlOrPath: string): boolean {
  return classifyCoinGeckoRequest(urlOrPath).allow;
}
