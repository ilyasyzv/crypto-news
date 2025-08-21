"use client"

import Link from "next/link"
import { ColumnDef } from "@tanstack/react-table"
import type { SortingFn } from "@tanstack/react-table"
import { SquareArrowOutUpRight } from 'lucide-react'
import type { Row } from "@/types"
import { formatNumber } from "@/lib/format"
import { looksLikeSolanaAddress } from "@/lib/utils"

const numericNullsLast = <TData extends object>(): SortingFn<TData> => (rowA, rowB, columnId) => {
  const a = rowA.getValue<number | null>(columnId)
  const b = rowB.getValue<number | null>(columnId)

  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1

  return a === b ? 0 : a < b ? -1 : 1
}

export const columns: ColumnDef<Row, unknown>[] = [
  {
    id: "pair",
    header: "Pool",
    accessorFn: (r) => `${r.base.symbol}/${r.quote.symbol}`,
    enableGlobalFilter: true,
    enableSorting: true,
    cell: ({ row }) => {
      const r = row.original
      const label = `${r.base.symbol}/${r.quote.symbol}`
      const mint = r.base.address
      const href = looksLikeSolanaAddress(mint) ? `/pools/${mint}` : null

      return href ? (
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 text-primary hover:underline underline-offset-4"
        >
          <span className="truncate">{label}</span>
          <SquareArrowOutUpRight
            className="h-3 w-3 opacity-70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : (
        <span title="No Solana mint from API">{label}</span>
      )
    },
    filterFn: "includesString",
  },
  {
    id: "dex",
    header: "DEX",
    accessorKey: "dex",
    enableGlobalFilter: true,
    enableSorting: true,
    filterFn: "includesString",
    cell: ({ getValue }) => String(getValue() ?? "—"),
  },
  {
    id: "priceUsd",
    header: "Price (USD)",
    accessorFn: (r) => r.priceUsd,
    sortingFn: numericNullsLast<Row>(),
    enableSorting: true,
    enableGlobalFilter: false,
    cell: ({ row }) => formatNumber(row.original.priceUsd, { maximumFractionDigits: 6 }),
  },
  {
    id: "volume24h",
    header: "24h Vol (USD)",
    accessorFn: (r) => r.volume24h,
    sortingFn: numericNullsLast<Row>(),
    enableSorting: true,
    enableGlobalFilter: false,
    cell: ({ row }) => formatNumber(row.original.volume24h),
  },
  {
    id: "fdvUsd",
    header: "FDV (USD)",
    accessorFn: (r) => r.fdvUsd,
    sortingFn: numericNullsLast<Row>(),
    enableSorting: true,
    enableGlobalFilter: false,
    cell: ({ row }) => formatNumber(row.original.fdvUsd),
  },
]
