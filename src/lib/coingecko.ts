import "server-only"
import type { Row } from "@/types"

const PAGE_SIZE = 20
const MAX_PAGES = Number(process.env.CG_MAX_PAGES ?? 10)
const PUBLIC_MAX_PER_PAGE = 250
const DETAILS_CONCURRENCY = 4

type PoolAttributes = {
  pool_address?: string
  price_usd?: number
  volume_24h_usd?: number
  fdv_usd?: number
  url?: string
  base_token?: { address?: string; symbol?: string; name?: string }
  quote_token?: { address?: string; symbol?: string; name?: string }
}

type RelRef = { data?: { type?: string; id?: string } | null } | null

type Pool = {
  id: string
  attributes: PoolAttributes
  relationships?: {
    dex?: RelRef
    base_token?: RelRef
    quote_token?: RelRef
  } | null
}

type IncludedItem = {
  id: string
  type: string
  attributes?: Record<string, unknown>
}

type Page = { data?: Pool[]; included?: IncludedItem[] }

type CoinMarketsItem = {
  id: string
  symbol: string
  name: string
  contract_address?: string | null
  current_price?: number | null
  total_volume?: number | null
  fully_diluted_valuation?: number | null
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init)
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

function tokenFromIncluded(rel: RelRef | undefined, inc: Map<string, IncludedItem>) {
  const id = rel?.data?.id
  if (!id) return null
  const item = inc.get(`token:${id}`)
  const a = (item?.attributes ?? {}) as {
    address?: string
    symbol?: string
    name?: string
  }
  return {
    address: a.address ?? "",
    symbol: (a.symbol ?? "?").toString(),
    name: (a.name ?? "Unknown").toString(),
  }
}

function num(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

function dexNameFromIncluded(rel: RelRef | undefined, inc: Map<string, IncludedItem>) {
  const id = rel?.data?.id
  if (!id) return "—"
  const item = inc.get(`dex:${id}`)
  const a = (item?.attributes ?? {}) as { name?: string; identifier?: string }
  return (a.name ?? a.identifier ?? "—").toString()
}

function mapPageToRows(page: Page): Row[] {
  const pools = page.data ?? []
  const inc = new Map<string, IncludedItem>()
  for (const it of page.included ?? []) inc.set(`${it.type}:${it.id}`, it)

  return pools.map((p) => {
    const attr = (p.attributes ?? {}) as Record<string, unknown>;
    
    const dex = dexNameFromIncluded(p.relationships?.dex, inc)

    const baseInc = tokenFromIncluded(p.relationships?.base_token, inc)
    const quoteInc = tokenFromIncluded(p.relationships?.quote_token, inc)

    const baseAttr = p.attributes.base_token
    const quoteAttr = p.attributes.quote_token

    const base = baseInc ?? {
      address: baseAttr?.address ?? "",
      symbol: (baseAttr?.symbol ?? "?").toString(),
      name: (baseAttr?.name ?? "Unknown").toString(),
    }
    const quote = quoteInc ?? {
      address: quoteAttr?.address ?? "",
      symbol: (quoteAttr?.symbol ?? "?").toString(),
      name: (quoteAttr?.name ?? "Unknown").toString(),
    }

    const priceUsd =
      num(attr['base_token_price_usd']) ??
      (num(attr['base_token_price_quote_token']) && num(attr['quote_token_price_usd'])
        ? num(attr['base_token_price_quote_token'])! * num(attr['quote_token_price_usd'])!
        : null);

    const volumeObj = (attr['volume_usd'] ?? {}) as { h24?: unknown; h6?: unknown; h1?: unknown };
    const volume24h =
      num(attr['volume_24h_usd']) ??
      num(volumeObj?.h24) ??
      num(volumeObj?.h6) ??
      num(volumeObj?.h1) ??
      null;

    const fdvUsd = num(attr['fdv_usd']) ?? null;
    const marketCapUsd = num(attr['market_cap_usd']) ?? null;
    const effectiveFdv = fdvUsd ?? marketCapUsd;

    return {
      poolAddress: p.attributes.pool_address ?? null,
      dex,
      base,
      quote,
      priceUsd,
      volume24h,
      fdvUsd: effectiveFdv ?? null,
      url: (attr['url'] as string) ?? null,
    }
  })
}

async function fetchSolanaMintForCoin(id: string): Promise<string> {
  const url =
    `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(id)}` +
    `?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`
  const detail = await requestJson<{ platforms?: Record<string, string | null> }>(url, {
    next: { revalidate: 300 },
  })
  const addr =
    detail?.platforms?.solana ??
    detail?.platforms?.["solana-contract"] ??
    null
  return typeof addr === "string" ? addr : ""
}

async function getFallbackSolanaTokens(limit: number): Promise<Row[]> {
  const out: Row[] = []
  const perPage = Math.min(PUBLIC_MAX_PER_PAGE, Math.max(20, limit))
  const totalPages = Math.ceil(limit / perPage)

  for (let page = 1; page <= totalPages && out.length < limit; page++) {
    const url =
      `https://api.coingecko.com/api/v3/coins/markets` +
      `?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc` +
      `&per_page=${perPage}&page=${page}&price_change_percentage=24h`

    const list = await requestJson<CoinMarketsItem[]>(url, { next: { revalidate: 60 } })
    if (!list?.length) break

    for (let i = 0; i < list.length && out.length < limit; i += DETAILS_CONCURRENCY) {
      const batch = list.slice(i, i + DETAILS_CONCURRENCY)
      const mints = await Promise.all(
        batch.map((c) =>
          c.contract_address ? Promise.resolve(c.contract_address) : fetchSolanaMintForCoin(c.id)
        )
      )

      batch.forEach((c, idx) => {
        out.push({
          poolAddress: null,
          dex: "—",
          base: {
            address: mints[idx] || "",
            symbol: (c.symbol ?? "").toUpperCase(),
            name: c.name ?? "Unknown",
          },
          quote: {
            address: "So11111111111111111111111111111111111111112",
            symbol: "SOL",
            name: "Solana",
          },
          priceUsd: c.current_price ?? null,
          volume24h: c.total_volume ?? null,
          fdvUsd: c.fully_diluted_valuation ?? null,
          url: `https://www.coingecko.com/en/coins/${c.id}`,
        })
      })
    }
  }

  return out.slice(0, limit)
}

export async function getTrendingSolanaPools(limit = 100): Promise<Row[]> {
  const key = process.env.COINGECKO_API_KEY

  if (key) {
    const acc: Row[] = []
    for (let page = 1; page <= MAX_PAGES && acc.length < limit; page++) {
      const url =
        `${process.env.COINGECKO_BASE}/onchain/networks/solana/trending_pools` +
        `?include=base_token,quote_token,network,dex&duration=24h&page=${page}`

      const pageJson = await requestJson<Page>(url, {
        headers: { "x-cg-demo-api-key": key },
        next: { revalidate: 30 },
      })
      const rows = pageJson ? mapPageToRows(pageJson) : []
      if (!rows.length) break

      acc.push(...rows)

      if (rows.length < PAGE_SIZE) break
    }

    if (acc.length) return acc.slice(0, limit)
  }

  return getFallbackSolanaTokens(limit)
}
