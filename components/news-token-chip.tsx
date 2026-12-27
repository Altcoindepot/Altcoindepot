"use client";

import Link from "next/link";
import { useState } from "react";
import { newsChipLogoSrc } from "@/lib/news-chip-logos";

/** Teal news pill: optional 18px major logo, then ticker. Text-only if no logo. */
export function NewsTokenChip({
  symbol,
  href,
  className,
}: {
  symbol: string;
  href: string;
  className: string;
}) {
  const src = newsChipLogoSrc(symbol);
  const [failed, setFailed] = useState(false);
  const showLogo = Boolean(src) && !failed;

  return (
    <Link href={href} className={className}>
      {showLogo ? (
        // eslint-disable-next-line @next/next/no-img-element -- local /coins asset
        <img
          src={src!}
          alt=""
          width={18}
          height={18}
          loading="lazy"
          decoding="async"
          className="size-[18px] shrink-0 rounded-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : null}
      {symbol}
    </Link>
  );
}
