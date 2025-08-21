"use client"

import useSWR from "swr"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatNumber, formatUSD } from "@/lib/format"

export type TokenSnapshot = {
  meta: {
    name: string
    symbol: string
    image?: string
    supply: number
    decimals: number
  }
  price: number | null
  marketCap: number | null
}

function initials(symbol?: string, name?: string) {
  const s = (symbol || name || "").replace(/[^A-Za-z0-9]/g, "")
  return s.slice(0, 2).toUpperCase() || "?"
}

function StatCard({ label, value, loading }: { label: string; value: string; loading?: boolean }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-4">
        <div className="text-sm text-muted-foreground">{label}</div>
        {loading ? <Skeleton className="h-7 w-36 mt-2" /> : <div className="text-2xl font-semibold mt-1">{value}</div>}
      </CardContent>
    </Card>
  )
}

export default function TokenAutoRefresh({
  mint,
  initial,
}: {
  mint: string
  initial: TokenSnapshot
}) {
  const fetcher = (url: string) => fetch(url).then((r) => r.json() as Promise<TokenSnapshot>)

  const { data, isLoading, isValidating } = useSWR<TokenSnapshot>(`/api/token/${mint}`, fetcher, {
    refreshInterval: 60_000,
    revalidateOnFocus: false,
    fallbackData: initial,
  })

  const d = data ?? initial
  const loading = !d || isLoading

  const priceStr = formatUSD(d?.price ?? null, { minimumFractionDigits: 2, maximumFractionDigits: 6 })
  const supplyStr = formatNumber(d?.meta?.supply ?? null, { minimumFractionDigits: 0, maximumFractionDigits: 4 })
  const mcStr = formatUSD(d?.marketCap ?? null, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                {d?.meta?.image ? (
                  <AvatarImage src={d.meta.image} alt={d.meta.symbol} />
                ) : null}
                <AvatarFallback className="text-base">{initials(d?.meta?.symbol, d?.meta?.name)}</AvatarFallback>
              </Avatar>
              <div>
                {loading ? (
                  <>
                    <Skeleton className="h-7 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                  </>
                ) : (
                  <>
                    <h1 className="text-2xl font-semibold leading-none">
                      {d.meta.name} <span className="text-muted-foreground">({d.meta.symbol})</span>
                    </h1>
                    <p className="text-sm text-muted-foreground break-all mt-1">Mint: {mint}</p>
                  </>
                )}
              </div>
            </div>
            <Badge variant="secondary" className="rounded-full px-3">
              {isValidating ? "Refreshing…" : "Live"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Price (USD)" value={priceStr} loading={loading} />
        <StatCard label="Supply" value={supplyStr} loading={loading} />
        <StatCard label="Market Cap (USD)" value={mcStr} loading={loading} />
      </div>
    </div>
  )
}
