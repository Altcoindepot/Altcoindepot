/**
 * Approved CoinGecko IDs for live `/coins/{id}` fetches.
 * Everything else stays on DexScreener — no Gecko list or search calls.
 */

export const TOP_50_COINGECKO_IDS = [
  "bitcoin",
  "ethereum",
  "tether",
  "binancecoin",
  "solana",
  "usd-coin",
  "ripple",
  "staked-ether",
  "dogecoin",
  "tron",
  "cardano",
  "wrapped-bitcoin",
  "chainlink",
  "avalanche-2",
  "stellar",
  "the-open-network",
  "shiba-inu",
  "sui",
  "hedera-hashgraph",
  "bitcoin-cash",
  "polkadot",
  "litecoin",
  "uniswap",
  "near",
  "dai",
  "pepe",
  "aptos",
  "internet-computer",
  "ethena-usde",
  "leo-token",
  "kaspa",
  "bittensor",
  "render-token",
  "polygon-ecosystem-token",
  "arbitrum",
  "filecoin",
  "vechain",
  "cosmos",
  "injective-protocol",
  "optimism",
  "maker",
  "aave",
  "crypto-com-chain",
  "mantle",
  "ethereum-classic",
  "hyperliquid",
  "ondo-finance",
  "bonk",
  "fetch-ai",
  "algorand",
  "reppo",
] as const;

export type Top50CoinGeckoId = (typeof TOP_50_COINGECKO_IDS)[number];

const TOP_50_ID_SET = new Set<string>(TOP_50_COINGECKO_IDS);

/** Dex chain + contract → top-50 CoinGecko id. Unknown contracts never hit Gecko. */
const TOP_50_CONTRACTS: Array<{ chain: string; address: string; id: Top50CoinGeckoId }> = [
  { chain: "ethereum", address: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", id: "wrapped-bitcoin" },
  { chain: "ethereum", address: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2", id: "ethereum" },
  { chain: "ethereum", address: "0x0000000000000000000000000000000000000000", id: "ethereum" },
  { chain: "ethereum", address: "0xdac17f958d2ee523a2206206994597c13d831ec7", id: "tether" },
  { chain: "ethereum", address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", id: "usd-coin" },
  { chain: "ethereum", address: "0x6b175474e89094c44da98b954eedeac495271d0f", id: "dai" },
  { chain: "ethereum", address: "0x514910771af9ca656af840dff83e8264ecf986ca", id: "chainlink" },
  { chain: "ethereum", address: "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984", id: "uniswap" },
  { chain: "ethereum", address: "0x6982508145454ce325ddbe47a25d4ec3d2311933", id: "pepe" },
  { chain: "ethereum", address: "0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce", id: "shiba-inu" },
  { chain: "ethereum", address: "0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9", id: "aave" },
  { chain: "ethereum", address: "0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2", id: "maker" },
  { chain: "ethereum", address: "0xae7ab96520de3a18e5e111b5eaab095312d7fe84", id: "staked-ether" },
  { chain: "ethereum", address: "0x4c9edd5852cd905f086c759e8383e09bff1e68b3", id: "ethena-usde" },
  { chain: "ethereum", address: "0xfaba6f8e4a5e8ab82f62fe7c39859fa577269be3", id: "ondo-finance" },
  { chain: "ethereum", address: "0xaea46a60368a7bd060eec7df8cba43b7ef41ad85", id: "fetch-ai" },
  { chain: "ethereum", address: "0x6de037ef9ad2725eb40118bb1702ebb27e4aeb24", id: "render-token" },
  { chain: "ethereum", address: "0xe28b3b32b6c345a34ff64674606124dd5aceca30", id: "injective-protocol" },
  { chain: "solana", address: "So11111111111111111111111111111111111111112", id: "solana" },
  { chain: "solana", address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", id: "bonk" },
  { chain: "bsc", address: "0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c", id: "binancecoin" },
  { chain: "bsc", address: "0x1d2f0da169ceb9fc7b3144628db156f3f6c60dbe", id: "ripple" },
  { chain: "bsc", address: "0xba2ae424d960c26247dd6c32edc70b295c744c43", id: "dogecoin" },
  { chain: "bsc", address: "0x3ee2200efb3400fabb9aacf31297cbdd1d435d47", id: "cardano" },
  { chain: "bsc", address: "0x7083609fce4d1d8dc0c979aab8c869ea2c873402", id: "polkadot" },
  { chain: "bsc", address: "0x4338665cbb7b2485a8855a139b75d5e34ab0db94", id: "litecoin" },
  { chain: "bsc", address: "0x76a797a59ba2c17726896976b7b3747bfd1d220f", id: "the-open-network" },
  { chain: "bsc", address: "0xa2b726b1145a4773f68593cf171187d8ebe4d495", id: "injective-protocol" },
  { chain: "bsc", address: "0x55d398326f99059ff775485246999027b3197955", id: "tether" },
  { chain: "bsc", address: "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d", id: "usd-coin" },
  { chain: "avalanche", address: "0xb31f66aa3c1e785363f0875a1b74e27b85fd66c7", id: "avalanche-2" },
  { chain: "sui", address: "0x2::sui::SUI", id: "sui" },
  { chain: "arbitrum", address: "0x912ce59144191c1204e64559fe8253a0e49e6548", id: "arbitrum" },
  { chain: "optimism", address: "0x4200000000000000000000000000000000000042", id: "optimism" },
  { chain: "polygon", address: "0x0000000000000000000000000000000000001010", id: "polygon-ecosystem-token" },
  { chain: "base", address: "0xff8104251e7761163fac3211ef5583fb3f8583d6", id: "reppo" },
];

const CONTRACT_TO_ID = new Map<string, Top50CoinGeckoId>();
for (const row of TOP_50_CONTRACTS) {
  CONTRACT_TO_ID.set(contractKey(row.chain, row.address), row.id);
}

function contractKey(chain: string, address: string): string {
  const c = chain.trim().toLowerCase();
  const a = address.trim();
  return `${c}:${a.startsWith("0x") ? a.toLowerCase() : a}`;
}

export function isTop50CoinId(id: string): boolean {
  return TOP_50_ID_SET.has(id.trim().toLowerCase());
}

export function top50IdForDexToken(chain: string, address: string): Top50CoinGeckoId | null {
  return CONTRACT_TO_ID.get(contractKey(chain, address)) ?? null;
}

/** CoinGecko asset-platform + contract, used only to allow known top-50 lookups. */
const GECKO_PLATFORM_CONTRACT_TO_ID = new Map<string, Top50CoinGeckoId>([
  ["ethereum:0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", "wrapped-bitcoin"],
  ["ethereum:0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2", "ethereum"],
  ["ethereum:0xdac17f958d2ee523a2206206994597c13d831ec7", "tether"],
  ["ethereum:0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", "usd-coin"],
  ["ethereum:0x6b175474e89094c44da98b954eedeac495271d0f", "dai"],
  ["ethereum:0x514910771af9ca656af840dff83e8264ecf986ca", "chainlink"],
  ["ethereum:0x1f9840a85d5af5bf1d1762f925bdaddc4201f984", "uniswap"],
  ["ethereum:0x6982508145454ce325ddbe47a25d4ec3d2311933", "pepe"],
  ["ethereum:0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce", "shiba-inu"],
  ["solana:So11111111111111111111111111111111111111112", "solana"],
  ["binance-smart-chain:0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c", "binancecoin"],
  ["avalanche:0xb31f66aa3c1e785363f0875a1b74e27b85fd66c7", "avalanche-2"],
  ["arbitrum-one:0x912ce59144191c1204e64559fe8253a0e49e6548", "arbitrum"],
  ["optimistic-ethereum:0x4200000000000000000000000000000000000042", "optimism"],
  ["ethereum:0xe28b3b32b6c345a34ff64674606124dd5aceca30", "injective-protocol"],
  ["binance-smart-chain:0xa2b726b1145a4773f68593cf171187d8ebe4d495", "injective-protocol"],
  ["base:0xff8104251e7761163fac3211ef5583fb3f8583d6", "reppo"],
]);

export function top50IdForGeckoContract(
  platform: string,
  address: string,
): Top50CoinGeckoId | null {
  const p = platform.trim().toLowerCase();
  const a = address.trim();
  const key = `${p}:${a.startsWith("0x") ? a.toLowerCase() : a}`;
  return GECKO_PLATFORM_CONTRACT_TO_ID.get(key) ?? null;
}
