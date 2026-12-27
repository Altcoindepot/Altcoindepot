/**
 * CoinGecko encyclopedia stats for `/token/[chain]/[address]` only.
 * Live price / chart stay on DexScreener — this module must never drive those.
 *
 * Credits: top-50 `/coins/{id}` at most once per 6 hours. Non-top-50 coins
 * never call CoinGecko.
 */

import { lookupCoinById, type CoinGeckoDetail } from "@/lib/coingecko";
import { peekTop50CoinDetail } from "@/lib/top-50-gecko-cache";
import { geckoPlatformIdForDexChain } from "@/lib/gecko-platform-map";
import { top50IdForDexToken } from "@/lib/top-50-coins";

export { geckoPlatformIdForDexChain };

/** Success TTL — 6 hours. */
export const GECKO_STATS_TTL_MS = 6 * 60 * 60 * 1000;

export type GeckoCoinStats = {
  geckoId: string;
  name: string | null;
  symbol: string | null;
  /** Cached CoinGecko `image.small` when present — never fetched for icons alone. */
  imageSmall: string | null;
  priceUsd: number | null;
  volumeUsd: number | null;
  athUsd: number | null;
  athDate: string | null;
  atlUsd: number | null;
  atlDate: string | null;
  circulatingSupply: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  categories: string[];
  homepage: string | null;
  /** ISO time this payload was fetched / last confirmed good. */
  fetchedAt: string;
};

function numOrNull(v: unknown): number | null {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  return v;
}

function positiveOrNull(v: unknown): number | null {
  const n = numOrNull(v);
  if (n == null || n <= 0) return null;
  return n;
}

function strOrNull(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

function usdField(
  md: CoinGeckoDetail["market_data"] | undefined,
  key: "current_price" | "total_volume" | "market_cap" | "ath" | "atl" | "fully_diluted_valuation",
): number | null {
  const bucket = md?.[key];
  if (!bucket || typeof bucket !== "object") return null;
  return numOrNull((bucket as Record<string, number>).usd);
}

export function geckoStatsFromDetail(coin: CoinGeckoDetail): GeckoCoinStats {
  const md = coin.market_data;
  const homepage = coin.links?.homepage?.map((h) => h.trim()).find(Boolean) ?? null;
  return {
    geckoId: coin.id,
    name: strOrNull(coin.name),
    symbol: strOrNull(coin.symbol),
    imageSmall: strOrNull(coin.image?.small) ?? strOrNull(coin.image?.large),
    priceUsd: usdField(md, "current_price"),
    volumeUsd: usdField(md, "total_volume"),
    athUsd: positiveOrNull(usdField(md, "ath")),
    athDate: strOrNull(md?.ath_date?.usd),
    atlUsd: positiveOrNull(usdField(md, "atl")),
    atlDate: strOrNull(md?.atl_date?.usd),
    circulatingSupply: numOrNull(md?.circulating_supply),
    totalSupply: numOrNull(md?.total_supply),
    maxSupply: numOrNull(md?.max_supply),
    marketCapUsd: usdField(md, "market_cap"),
    fdvUsd: usdField(md, "fully_diluted_valuation"),
    categories: (coin.categories ?? []).filter((c) => c.trim()).slice(0, 8),
    homepage,
    fetchedAt: new Date().toISOString(),
  };
}

export function peekGeckoCoinStatsCached(input: {
  chain: string;
  address: string;
}): GeckoCoinStats | null {
  const id = top50IdForDexToken(input.chain, input.address);
  if (!id) return null;
  const coin = peekTop50CoinDetail(id);
  return coin ? geckoStatsFromDetail(coin) : null;
}

/**
 * Top-50 CoinGecko fundamentals for a Dex token page.
 * Returns `null` when the contract is not in the approved list, or cache is cold.
 */
export async function getGeckoCoinStats(input: {
  chain: string;
  address: string;
}): Promise<GeckoCoinStats | null> {
  const id = top50IdForDexToken(input.chain, input.address);
  if (!id) {
    console.info("[gecko-coin-stats]", {
      route: "/token/[chain]/[address]",
      status: "not-top-50",
      chain: input.chain,
    });
    return null;
  }

  const result = await lookupCoinById(id);
  if (result.status !== "ok") {
    console.info("[gecko-coin-stats]", {
      route: "/token/[chain]/[address]",
      geckoId: id,
      status: result.status,
    });
    return peekGeckoCoinStatsCached(input);
  }

  return geckoStatsFromDetail(result.coin);
}
