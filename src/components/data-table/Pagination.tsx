"use client"

import * as React from "react"
import type { Table } from "@tanstack/react-table"
import type { Row } from "@/types"
import { Button } from "@/components/ui/button"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"

type Props = {
  table: Table<Row>
  pageSizeOptions?: number[]
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 30, 50]

export default function Pagination({ table, pageSizeOptions = PAGE_SIZE_OPTIONS }: Props) {
  const totalRows = table.getFilteredRowModel().rows.length
  const { pageIndex, pageSize } = table.getState().pagination
  const pageFrom = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const pageTo = Math.min(totalRows, (pageIndex + 1) * pageSize)
  const pageCount = table.getPageCount() || 1

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-muted-foreground">
        {totalRows === 0 ? "No results" : `${pageFrom}–${pageTo} of ${totalRows}`}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Rows per page</span>

        <Select
          value={String(pageSize)}
          onValueChange={(v) => {
            table.setPageSize(parseInt(v, 10))
            table.setPageIndex(0)
          }}
        >
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="mx-2 text-sm tabular-nums">
          Page {pageIndex + 1} / {pageCount}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
          aria-label="First page"
        >
          «
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          aria-label="Previous page"
        >
          ‹
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          aria-label="Next page"
        >
          ›
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
          aria-label="Last page"
        >
          »
        </Button>
      </div>
    </div>
  )
}
