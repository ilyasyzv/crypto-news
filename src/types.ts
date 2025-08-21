export type TokenRef = {
  address: string
  symbol: string
  name: string
}

export type Row = {
  poolAddress: string | null
  dex: string
  base: TokenRef
  quote: TokenRef
  priceUsd: number | null
  volume24h: number | null
  fdvUsd: number | null
  url?: string | null
}

export type TokenMeta = {
  name: string
  symbol: string
  image?: string
  supply: number
  decimals: number
}

export type TokenPageData = {
  meta: TokenMeta
  price: number | null
  marketCap: number | null
}
