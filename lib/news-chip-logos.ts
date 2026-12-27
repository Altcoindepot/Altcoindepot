/**
 * Local major-coin logos for news chips. Paths are same-origin files —
 * no runtime CoinGecko or Dex image fetch.
 */

const NEWS_CHIP_LOGOS: Record<string, string> = {
  BTC: "/coins/btc.png",
  ETH: "/coins/eth.png",
  SOL: "/coins/sol.png",
  INJ: "/coins/inj.png",
  BNB: "/coins/bnb.png",
  XRP: "/coins/xrp.svg",
  DOGE: "/coins/doge.png",
  ADA: "/coins/ada.png",
  AVAX: "/coins/avax.png",
  LINK: "/coins/link.png",
  SUI: "/coins/sui.png",
  TON: "/coins/ton.png",
  DOT: "/coins/dot.png",
  LTC: "/coins/ltc.png",
  ARB: "/coins/arb.jpg",
  OP: "/coins/op.png",
  PEPE: "/coins/pepe.jpeg",
  BONK: "/coins/bonk.jpg",
  WIF: "/coins/wif.jpg",
  USDC: "/coins/usdc.png",
  USDT: "/coins/usdt.png",
};

/** Local logo path for a detected major, or null when the chip should be text-only. */
export function newsChipLogoSrc(symbol: string): string | null {
  const key = symbol.trim().toUpperCase();
  return NEWS_CHIP_LOGOS[key] ?? null;
}
