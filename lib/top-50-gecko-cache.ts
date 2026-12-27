/**
 * 6-hour cache for approved top-50 `/coins/{id}` payloads.
 * Shared across Next.js route module instances via globalThis + a file under `.next/cache`.
 * Failed refreshes keep serving the last good snapshot.
 */

import type { CoinGeckoDetail, CoinLookupResult } from "@/lib/coingecko";
import { isTop50CoinId } from "@/lib/top-50-coins";

export const TOP_50_GECKO_TTL_MS = 6 * 60 * 60 * 1000;

type CacheEntry = {
  coin: CoinGeckoDetail;
  fetchedAtMs: number;
};

type CacheStore = {
  successCache: Map<string, CacheEntry>;
  lastGood: Map<string, CoinGeckoDetail>;
  inflight: Map<string, Promise<CoinLookupResult>>;
  creditDay: string;
  dailyFetchCount: number;
  hydratedFromFile: boolean;
};

type FilePayload = {
  entries: Record<string, CacheEntry>;
  creditDay: string;
  dailyFetchCount: number;
};

const GLOBAL_KEY = "__altcoindepotTop50GeckoCache";

function store(): CacheStore {
  const g = globalThis as typeof globalThis & {
    [GLOBAL_KEY]?: CacheStore;
  };
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = {
      successCache: new Map(),
      lastGood: new Map(),
      inflight: new Map(),
      creditDay: "",
      dailyFetchCount: 0,
      hydratedFromFile: false,
    };
  }
  return g[GLOBAL_KEY];
}

function utcDayStamp(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

function canUseFs(): boolean {
  return typeof process !== "undefined" && Boolean(process.versions?.node);
}

function cacheFilePath(): string | null {
  if (!canUseFs()) return null;
  try {
    // Lazy require keeps this module usable if a bundler traces it toward edge.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("node:path") as typeof import("node:path");
    return path.join(process.cwd(), ".next", "cache", "top-50-gecko.json");
  } catch {
    return null;
  }
}

function hydrateFromFile() {
  const s = store();
  if (s.hydratedFromFile) return;
  s.hydratedFromFile = true;
  const file = cacheFilePath();
  if (!file) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require("node:fs") as typeof import("node:fs");
    if (!fs.existsSync(file)) return;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as FilePayload;
    if (!parsed || typeof parsed !== "object" || !parsed.entries) return;
    const now = Date.now();
    for (const [id, entry] of Object.entries(parsed.entries)) {
      if (!entry?.coin || typeof entry.fetchedAtMs !== "number") continue;
      s.lastGood.set(id, entry.coin);
      if (now - entry.fetchedAtMs < TOP_50_GECKO_TTL_MS) {
        s.successCache.set(id, entry);
      }
    }
    if (parsed.creditDay === utcDayStamp()) {
      s.creditDay = parsed.creditDay;
      s.dailyFetchCount = Number(parsed.dailyFetchCount) || 0;
    }
  } catch (err) {
    console.warn("[coingecko] top-50 cache file read failed", err);
  }
}

function persistToFile() {
  const file = cacheFilePath();
  if (!file) return;
  const s = store();
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require("node:fs") as typeof import("node:fs");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("node:path") as typeof import("node:path");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const entries: Record<string, CacheEntry> = {};
    for (const [id, coin] of s.lastGood) {
      const fresh = s.successCache.get(id);
      entries[id] = fresh ?? { coin, fetchedAtMs: 0 };
    }
    const payload: FilePayload = {
      entries,
      creditDay: s.creditDay,
      dailyFetchCount: s.dailyFetchCount,
    };
    fs.writeFileSync(file, JSON.stringify(payload));
  } catch (err) {
    console.warn("[coingecko] top-50 cache file write failed", err);
  }
}

function noteSuccessfulFetch(id: string, fetchedAtMs: number) {
  const s = store();
  const day = utcDayStamp(fetchedAtMs);
  if (day !== s.creditDay) {
    s.creditDay = day;
    s.dailyFetchCount = 0;
  }
  s.dailyFetchCount += 1;
  console.info("[coingecko] top-50 fetch", {
    id,
    timestamp: new Date(fetchedAtMs).toISOString(),
    dailyCount: s.dailyFetchCount,
    day,
  });
}

export function peekTop50CoinDetail(id: string): CoinGeckoDetail | null {
  hydrateFromFile();
  const s = store();
  const safe = id.trim().toLowerCase();
  const hit = s.successCache.get(safe);
  if (hit && Date.now() - hit.fetchedAtMs < TOP_50_GECKO_TTL_MS) return hit.coin;
  return s.lastGood.get(safe) ?? null;
}

export function readTop50CacheState(id: string): {
  coin: CoinGeckoDetail | null;
  fresh: boolean;
} {
  hydrateFromFile();
  const s = store();
  const safe = id.trim().toLowerCase();
  const hit = s.successCache.get(safe);
  if (hit && Date.now() - hit.fetchedAtMs < TOP_50_GECKO_TTL_MS) {
    return { coin: hit.coin, fresh: true };
  }
  return { coin: s.lastGood.get(safe) ?? null, fresh: false };
}

export async function getTop50CoinDetail(
  id: string,
  fetcher: (safe: string) => Promise<CoinLookupResult>,
): Promise<CoinLookupResult> {
  const safe = id.trim().toLowerCase();
  if (!isTop50CoinId(safe)) {
    console.error("[coingecko] BLOCKED non-top-50 /coins/{id}", { id: safe });
    return { status: "unavailable" };
  }

  const cached = readTop50CacheState(safe);
  if (cached.fresh && cached.coin) {
    return { status: "ok", coin: cached.coin };
  }

  const s = store();
  const pending = s.inflight.get(safe);
  if (pending) return pending;

  const work = (async (): Promise<CoinLookupResult> => {
    const result = await fetcher(safe);
    if (result.status === "ok") {
      const now = Date.now();
      s.successCache.set(safe, { coin: result.coin, fetchedAtMs: now });
      s.lastGood.set(safe, result.coin);
      noteSuccessfulFetch(safe, now);
      persistToFile();
      return result;
    }
    const stale = s.lastGood.get(safe);
    if (stale) {
      console.warn("[coingecko] top-50 fetch failed — serving last good cache", {
        id: safe,
        status: result.status,
      });
      return { status: "ok", coin: stale };
    }
    return result;
  })().finally(() => {
    s.inflight.delete(safe);
  });

  s.inflight.set(safe, work);
  return work;
}

export function getTop50DailyCreditCount(): { day: string; count: number } {
  hydrateFromFile();
  const s = store();
  return { day: s.creditDay || utcDayStamp(), count: s.dailyFetchCount };
}
