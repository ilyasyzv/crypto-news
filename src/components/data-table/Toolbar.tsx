"use client"

import * as React from "react"
import type { Table } from "@tanstack/react-table"
import type { Row } from "@/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

type Props = {
  table: Table<Row>
  data: Row[]
}

const ALL = "__ALL__"

export default function Toolbar({ table, data }: Props) {
  const [search, setSearch] = React.useState<string>("")
  const dexColumn = table.getColumn("dex")

  const uniqueDexes = React.useMemo(() => {
    const set = new Set<string>()
    for (const r of data) if (r.dex) set.add(r.dex)
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [data])

  const dexFilter = (dexColumn?.getFilterValue() as string | undefined) ?? undefined
  const dexSelectValue = dexFilter ?? ALL

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-2">
        <Input
          value={search}
          onChange={(e) => {
            const v = e.target.value
            setSearch(v)
            table.setGlobalFilter(v)
            table.setPageIndex(0)
          }}
          placeholder="Search pair, token, or DEX…"
          className="w-64"
        />

        <Select
          value={dexSelectValue}
          onValueChange={(v) => {
            if (v === ALL) dexColumn?.setFilterValue(undefined)
            else dexColumn?.setFilterValue(v)
            table.setPageIndex(0)
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All DEXes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All DEXes</SelectItem>
            {uniqueDexes.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="outline"
        onClick={() => {
          setSearch("")
          table.resetSorting()
          table.resetColumnFilters()
          table.setGlobalFilter("")
          table.setPageIndex(0)
          table.setPageSize(20)
        }}
      >
        Reset
      </Button>
    </div>
  )
}
