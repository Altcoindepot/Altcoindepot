"use client";

import type { DashboardSnapshot, LowCapRow } from "@/lib/dashboard-data";
import {
  pickHomeTopMovers,
  type ChainMoversBoard,
  type ChainMoverRow,
} from "@/lib/dex-chain-movers";
import type { DexHeatSnapshot } from "@/lib/dex-narrative-heat";
import type { SiteNewsItem } from "@/lib/site-news";
import Link from "next/link";
import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { MarketSentimentWidget } from "@/components/dashboard/market-sentiment-widget";
import { HomeTopMovers, HomeSearchStrip } from "@/components/dashboard/home-top-movers";
import { DexHeatRotation } from "@/components/dashboard/dex-heat-rotation";
import { HomeLowCapsStrip } from "@/components/dashboard/home-low-caps-strip";
import { HomeNewsFeed } from "@/components/home-news-feed";
import { DisclaimerNote } from "@/components/disclaimer-note";
import { normalizeDexChainId } from "@/lib/dex-token-path";
import { formatChainLabel } from "@/lib/format-chain";

const HOME_MOVERS_LIMIT = 8;

function HomeMoversFiltered({
  boards,
  fallbackRows,
}: {
  boards: ChainMoversBoard[];
  fallbackRows: ChainMoverRow[];
}) {
  const searchParams = useSearchParams();
  const chain = normalizeDexChainId(searchParams.get("chain") ?? "") ?? "";
  const rows = useMemo(() => {
    if (boards.length > 0) {
      return pickHomeTopMovers(boards, HOME_MOVERS_LIMIT, chain || null);
    }
    if (!chain) return fallbackRows.slice(0, HOME_MOVERS_LIMIT);
    return fallbackRows
      .filter((r) => {
        const c = normalizeDexChainId(r.chain);
        return c === chain;
      })
      .slice(0, HOME_MOVERS_LIMIT);
  }, [boards, fallbackRows, chain]);

  return (
    <div>
      {chain ? (
        <p className="mb-1.5 text-[11px] font-medium text-teal-300/90">
          Top movers · {formatChainLabel(chain)} only
        </p>
      ) : null}
      <HomeTopMovers rows={rows} />
    </div>
  );
}

/**
 * Home composition.
 * Search → news → low caps → movers → heat (narrative sits lower).
 */
export function DashboardHome({
  snapshot,
  watchlistOnly = false,
  initialNewsItems,
  initialNewsStale,
  initialNewsSourcesLabel,
  topMovers = [],
  moverBoards = [],
  dexHeat,
  lowCaps = [],
}: {
  snapshot: DashboardSnapshot;
  watchlistOnly?: boolean;
  initialNewsItems?: SiteNewsItem[];
  initialNewsStale?: boolean;
  initialNewsSourcesLabel?: string;
  topMovers?: ChainMoverRow[];
  moverBoards?: ChainMoversBoard[];
  dexHeat: DexHeatSnapshot;
  lowCaps?: LowCapRow[];
}) {
  const movers = (
    <Suspense fallback={<HomeTopMovers rows={topMovers.slice(0, HOME_MOVERS_LIMIT)} />}>
      <HomeMoversFiltered boards={moverBoards} fallbackRows={topMovers} />
    </Suspense>
  );

  const heat = (
    <Suspense
      fallback={
        <div className="h-32 rounded-2xl border border-white/10 bg-[#0c0e14] animate-pulse sm:h-40" />
      }
    >
      <DexHeatRotation
        snapshot={dexHeat}
        chipGridClassName="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4 lg:gap-3"
      />
    </Suspense>
  );

  const news = (
    <HomeNewsFeed
      initialItems={initialNewsItems}
      initialStale={initialNewsStale}
      initialSourcesLabel={initialNewsSourcesLabel}
      maxItems={6}
      maxItemsMobile={6}
    />
  );

  const search = (
    <div className="home-sticky-search sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-30 -mx-0.5 px-0.5 py-1.5 backdrop-blur-md md:static md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
      <HomeSearchStrip />
    </div>
  );

  return (
    <div className="w-full overflow-x-hidden">
      <div className="home-fold mx-auto max-w-[90rem] space-y-4 px-2.5 pb-5 pt-2.5 sm:space-y-6 sm:px-6 sm:pb-10 sm:pt-4">
        {watchlistOnly ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-full border border-teal-400/25 bg-teal-500/10 px-4 py-2">
            <p className="text-xs text-teal-100">Watchlist filter on</p>
            <Link
              href="/"
              className="text-[11px] font-semibold text-teal-200 underline-offset-2 hover:underline"
            >
              Clear
            </Link>
          </div>
        ) : null}

        {search}
        {news}
        <HomeLowCapsStrip rows={lowCaps} />
        {movers}
        {heat}
        <MarketSentimentWidget pulse={snapshot.pulse} variant="strip" />

        <DisclaimerNote className="text-[11px]">
          Pair stats from DexScreener · informational only · not financial advice
        </DisclaimerNote>
      </div>
    </div>
  );
}
