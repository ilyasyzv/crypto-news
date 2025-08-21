const RAY_BASE = process.env.RAYDIUM_API_BASE

type PriceNode =
  | number
  | string
  | { price?: unknown; priceUsd?: unknown; usdPrice?: unknown }

type PriceMap = Record<string, PriceNode> & {
  data?: Record<string, PriceNode>
}

function extractPrice(obj: PriceMap, mint: string): number | null {
  const container = (obj.data && typeof obj.data === 'object') ? obj.data : obj
  const node = container?.[mint]
  if (node == null) return null

  if (typeof node === 'number') return Number.isFinite(node) ? node : null
  if (typeof node === 'string') {
    const n = Number(node)
    return Number.isFinite(n) ? n : null
  }
  if (typeof node === 'object') {
    const v = (node).price ?? (node).priceUsd ?? (node).usdPrice
    const n = typeof v === 'string' ? Number(v) : v
    return typeof n === 'number' && Number.isFinite(n) ? n : null
  }
  return null
}

async function tryFetch(url: string): Promise<PriceMap | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 30 } })
    if (!res.ok) return null
    return (await res.json()) as PriceMap
  } catch {
    return null
  }
}

export async function getRaydiumPriceByMint(mint: string): Promise<number | null> {
  const urls = [
    `${RAY_BASE}/mint/price?mints=${encodeURIComponent(mint)}`,
    `${RAY_BASE}/v2/price?addresses=${encodeURIComponent(mint)}`,
  ]

  for (const url of urls) {
    const j = await tryFetch(url)
    const price = j ? extractPrice(j, mint) : null
    if (price != null) return price
  }

  if ((process.env.PRICE_FALLBACK ?? '').toLowerCase() === 'on') {
    const u = `https://lite-api.jup.ag/price/v3?ids=${encodeURIComponent(mint)}`
    const j = await tryFetch(u)
    const price = j ? extractPrice(j, mint) : null
    if (price != null) return price
  }

  return null
}
