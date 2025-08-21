import { notFound } from "next/navigation"
import { getTokenMeta } from "@/lib/solana"
import { getRaydiumPriceByMint } from "@/lib/raydium"
import TokenAutoRefresh from "@/components/token-auto-refresh"
import { TokenPageData } from "@/types"

export const dynamic = "force-dynamic"

async function fetchAll(mint: string): Promise<TokenPageData> {
  const [meta, price] = await Promise.all([getTokenMeta(mint), getRaydiumPriceByMint(mint)])
  const marketCap = price !== null && meta.supply ? price * meta.supply : null
  return { meta, price, marketCap }
}

export default async function Page({ params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params
  if (!mint) notFound()
  const initial = await fetchAll(mint)
  return (
    <main className="p-6">
      <TokenAutoRefresh mint={mint} initial={initial} />
    </main>
  )
}
