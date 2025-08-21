import { NextResponse, type NextRequest } from "next/server"
import { getTokenMeta } from "@/lib/solana"
import { getRaydiumPriceByMint } from "@/lib/raydium"
import type { TokenPageData } from "@/types"

export const revalidate = 0

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ mint: string }> }
) {
  try {
    const { mint } = await params

    if (!mint) {
      return NextResponse.json({ error: "missing mint" }, { status: 400 })
    }

    const [meta, price] = await Promise.all([
      getTokenMeta(mint),
      getRaydiumPriceByMint(mint),
    ])

    const marketCap = price != null && meta.supply != null ? price * meta.supply : null
    const payload: TokenPageData = { meta, price, marketCap }

    return NextResponse.json(payload, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 })
  }
}