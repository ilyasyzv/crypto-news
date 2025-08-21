import "server-only"
import { Connection, PublicKey } from "@solana/web3.js"
import {
  getMint,
  getTokenMetadata,
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token"
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults"
import { publicKey as umiPublicKey } from "@metaplex-foundation/umi"
import { safeFetchMetadataFromSeeds } from "@metaplex-foundation/mpl-token-metadata"
import type { TokenMeta } from "@/types"

const DEFAULT_RPC =
  process.env.SOLANA_RPC_URL && /^https?:/i.test(process.env.SOLANA_RPC_URL)
    ? process.env.SOLANA_RPC_URL
    : "https://api.mainnet-beta.solana.com"

function getConnection() {
  return new Connection(DEFAULT_RPC, "confirmed")
}

function bigintToDecimalNumber(n: bigint, decimals: number): number {
  const s = n.toString()
  if (decimals <= 0) return Number(s)
  if (s.length > decimals) {
    const whole = s.slice(0, s.length - decimals)
    const frac = s.slice(s.length - decimals)
    return Number(`${whole}.${frac}`)
  }
  const frac = s.padStart(decimals, "0")
  return Number(`0.${frac}`)
}

async function detectTokenProgramId(mint: PublicKey) {
  const info = await getConnection().getAccountInfo(mint, "confirmed")
  if (!info) throw new Error("Mint account not found")
  const owner = info.owner.toBase58()
  if (owner === TOKEN_PROGRAM_ID.toBase58()) return TOKEN_PROGRAM_ID
  if (owner === TOKEN_2022_PROGRAM_ID.toBase58()) return TOKEN_2022_PROGRAM_ID
  throw new Error(`Account is not a token mint (owner ${owner})`)
}

function clean(s?: string | null) {
  return (s ?? "").replace(/\0/g, "").trim()
}

export async function getTokenMeta(mintStr: string): Promise<TokenMeta> {
  const conn = getConnection()
  const mint = new PublicKey(mintStr)
  const programId = await detectTokenProgramId(mint)

  const mintInfo = await getMint(conn, mint, "confirmed", programId)
  const decimals = mintInfo.decimals
  const supply = bigintToDecimalNumber(mintInfo.supply, decimals)

  let name = "Unknown"
  let symbol = "UNK"
  let image: string | undefined
  let uri: string | undefined

  if (programId.equals(TOKEN_2022_PROGRAM_ID)) {
    try {
      const md = await getTokenMetadata(conn, mint, "confirmed")
      name = clean(md?.name) || name
      symbol = clean(md?.symbol) || symbol
      uri = clean(md?.uri)
    } catch {}
  } else {
    try {
      const umi = createUmi(DEFAULT_RPC)
      const md = await safeFetchMetadataFromSeeds(umi, { mint: umiPublicKey(mintStr) })
      name = clean(md?.name) || name
      symbol = clean(md?.symbol) || symbol
      uri = clean(md?.uri)
    } catch {}
  }

  if (uri) {
    try {
      const r = await fetch(uri, { next: { revalidate: 300 } })
      if (r.ok) {
        const j = (await r.json()) as { image?: string; name?: string; symbol?: string }
        if (j.name) name = j.name
        if (j.symbol) symbol = j.symbol
        if (typeof j.image === "string") image = j.image
      }
    } catch {}
  }

  return { name, symbol, image, supply, decimals }
}
