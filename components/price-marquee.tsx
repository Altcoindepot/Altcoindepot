"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { readResponseJsonSafely } from "@/lib/read-response-json";

type MarqueeItem = {
  id: string;
  symbol: string;
  name?: string;
  imageUrl?: string | null;
  priceUsd: number | null;
  changePct: number | null;
};

function formatUsd(n: number | null | undefined) {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 1 ? 4 : 2,
  }).format(n);
}

function pctClass(v: number | null | undefined) {
  if (v == null || Number.isNaN(v)) return "text-zinc-500";
  return v >= 0 ? "text-emerald-400" : "text-red-400";
}

function TickerItem({ item, compact }: { item: MarqueeItem; compact: boolean }) {
  const icon = compact ? "size-3.5" : "size-4 sm:size-5";
  return (
    <div
      className={`flex shrink-0 items-center whitespace-nowrap ${
        compact ? "gap-1 text-[11px]" : "gap-1.5 text-xs sm:gap-2.5 sm:text-sm"
      }`}
    >
      {item.imageUrl ? (
        <span className={`relative ${icon} shrink-0 overflow-hidden rounded-full ring-1 ring-white/15`}>
          <Image
            src={item.imageUrl}
            alt=""
            width={compact ? 14 : 20}
            height={compact ? 14 : 20}
            sizes={compact ? "14px" : "20px"}
            className="object-cover"
          />
        </span>
      ) : (
        <span
          className={`flex ${icon} shrink-0 items-center justify-center rounded-full bg-zinc-800 font-bold text-zinc-400 ring-1 ring-white/15 ${
            compact ? "text-[7px]" : "text-[8px] sm:text-[9px]"
          }`}
        >
          {(item.symbol || "?").slice(0, 1)}
        </span>
      )}
      <span className="font-medium text-zinc-200">{item.symbol.toUpperCase()}</span>
      <span className="font-mono tabular-nums text-zinc-100">{formatUsd(item.priceUsd)}</span>
      <span
        className={`font-mono tabular-nums ${compact ? "text-[10px]" : "text-[10px] sm:text-xs"} ${pctClass(item.changePct)}`}
      >
        {item.changePct != null
          ? `${item.changePct >= 0 ? "+" : ""}${item.changePct.toFixed(2)}%`
          : "—"}
      </span>
    </div>
  );
}

/**
 * Sitewide Dex price strip — animated scroll on all breakpoints (desktop + mobile).
 * Data from /api/price-marquee — never CoinGecko /coins/markets.
 */
export function PriceMarquee() {
  const pathname = usePathname() || "/";
  const compact = pathname === "/" || pathname === "/news";
  const [items, setItems] = useState<MarqueeItem[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch(`/api/price-marquee?_=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await readResponseJsonSafely(res);
        if (!mounted || !data || typeof data !== "object") return;
        const list = (data as { items?: MarqueeItem[] }).items;
        if (Array.isArray(list) && list.length > 0) setItems(list);
      } catch {
        /* keep empty / previous */
      }
    }
    void load();
    const id = window.setInterval(() => {
      void load();
    }, 60_000);
    return () => {
      mounted = false;
      window.clearInterval(id);
    };
  }, []);

  if (items.length === 0) {
    return (
      <div
        className={`border-b border-teal-400/15 bg-[var(--bg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
          compact ? "py-1.5" : "py-2.5"
        }`}
        aria-hidden
      />
    );
  }

  // Duplicate for seamless -50% loop (same track on mobile + desktop).
  const loop = [...items, ...items];

  return (
    <div
      className={`border-b border-teal-400/15 bg-[var(--bg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
        compact ? "py-1" : "py-2 sm:py-2.5"
      }`}
      aria-label="Live Dex movers ticker"
    >
      <div className="group/marquee relative overflow-hidden">
        <div
          className={`animate-marquee-track flex w-max items-center ${
            compact ? "gap-4 pr-4" : "gap-6 pr-6 sm:gap-10 sm:pr-10"
          }`}
        >
          {loop.map((item, i) => (
            <TickerItem key={`${item.id}-${i}`} item={item} compact={compact} />
          ))}
        </div>
      </div>
    </div>
  );
}
