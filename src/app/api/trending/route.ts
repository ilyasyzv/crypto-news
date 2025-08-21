import { NextResponse } from "next/server"
import { getTrendingSolanaPools } from "@/lib/coingecko"

export const revalidate = 0

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const limit = Math.max(20, Math.min(1000, Number(url.searchParams.get("limit") ?? 100)))
    const data = await getTrendingSolanaPools(limit)
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 })
  }
}
