import Link from "next/link";
import type { LowCapRow } from "@/lib/dashboard-data";
import { formatDexPct, formatDexPriceUsd } from "@/lib/dex-pair-fields";
import { dexTokenPath } from "@/lib/dex-token-path";
import { TokenAvatar } from "@/components/token-avatar";

const STRIP_LIMIT = 5;

function tokenHref(row: LowCapRow): string | null {
  return dexTokenPath(row.chain, row.contractAddress);
}

/** Compact homepage strip — 4–5 DexScreener low caps, wrap instead of sideways scroll. */
export function HomeLowCapsStrip({ rows }: { rows: LowCapRow[] }) {
  const items = rows
    .map((row) => ({ row, href: tokenHref(row) }))
    .filter((item): item is { row: LowCapRow; href: string } => Boolean(item.href))
    .slice(0, STRIP_LIMIT);

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="home-low-caps-heading" className="min-w-0">
      <div className="mb-2 flex items-end justify-between gap-3">
        <h2
          id="home-low-caps-heading"
          className="text-sm font-bold tracking-tight text-zinc-50 sm:text-base"
        >
          New & Low Caps
        </h2>
        <Link
          href="/new-low-caps"
          className="shrink-0 text-xs font-semibold text-teal-300/90 hover:text-teal-200"
        >
          View all →
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {items.map(({ row, href }) => {
          const change = row.change7d;
          const up = (change ?? 0) >= 0;
          return (
            <li key={row.id} className="min-w-0">
              <Link
                href={href}
                className="flex min-h-12 items-center gap-2 rounded-xl border border-teal-400/20 bg-white/[0.03] px-2.5 py-2 transition-colors hover:border-teal-400/35 hover:bg-white/[0.05]"
              >
                <TokenAvatar symbol={row.symbol} imageUrl={row.image || null} size={24} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-mono text-[12px] font-bold uppercase text-zinc-50">
                    {row.symbol}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 font-mono text-[10px] tabular-nums">
                    <span className="text-zinc-300">{formatDexPriceUsd(row.priceUsd)}</span>
                    <span className={up ? "text-teal-300" : "text-rose-300"}>
                      {formatDexPct(change)}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
