"use client"

import useSWR from "swr"
import { DataTable } from "@/components/data-table/data-table"
import { columns } from "@/components/data-table/columns"
import { Row } from "@/types"

export default function AutoRefresh({ initial }: { initial: Row[] }) {
  const fetcher = (url: string) => fetch(url).then((r) => r.json() as Promise<Row[]>)
  const { data } = useSWR<Row[]>("/api/trending", fetcher, {
    refreshInterval: 60_000,
    fallbackData: initial,
  })
  return <DataTable columns={columns} data={data ?? initial} />
}
