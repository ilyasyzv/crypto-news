import { Suspense } from "react"
import AutoRefresh from "@/components/auto-refresh"
import Loading from "@/components/ui/loading"
import { getTrendingSolanaPools } from "@/lib/coingecko"
import { Row } from "@/types"

async function getRows(): Promise<Row[]> {
  return await getTrendingSolanaPools(30)
}

export default async function Page() {
  const initial = await getRows()
  return (
    <main className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Trending Solana Pools</h1>
      <Suspense fallback={<Loading />}>
        <AutoRefresh initial={initial} />
      </Suspense>
    </main>
  )
}
