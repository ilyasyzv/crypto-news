"use client"

import * as React from "react"
import { flexRender, type ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Row } from "@/types"
import { looksLikeSolanaAddress } from '@/lib/utils'
import { useDataTable } from "./useDataTable"
import Toolbar from "./Toolbar"
import Pagination from "./Pagination"
import { Button } from '@/components/ui/button'

type Props = {
  columns: ColumnDef<Row, unknown>[]
  data: Row[]
}

export function DataTable({ columns, data }: Props) {
  const { table } = useDataTable(columns, data)

  return (
    <div className="space-y-3">
      <Toolbar table={table} data={data} />

      <div className="rounded-2xl border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => {
                  const canSort = h.column.getCanSort()
                  const sorted = h.column.getIsSorted() as false | "asc" | "desc"
                  return (
                    <TableHead key={h.id}>
                      {canSort ? (
                        <Button
                          variant="ghost"
                          className="h-8 px-0 font-medium inline-flex items-center gap-1"
                          onClick={h.column.getToggleSortingHandler()}
                          aria-label={`Sort by ${String(h.column.id)}`}
                        >
                          <span>{flexRender(h.column.columnDef.header, h.getContext())}</span>
                          {sorted === "asc" ? (
                            <ArrowUp className="h-4 w-4 opacity-70" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="h-4 w-4 opacity-70" />
                          ) : (
                            <ArrowUpDown className="h-4 w-4 opacity-60" />
                          )}
                        </Button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getPaginationRowModel().rows.map((row) => {
              const mint = row.original.base.address
              const href = looksLikeSolanaAddress(mint) ? `/pools/${mint}` : null
              return (
                <TableRow
                  key={row.id}
                  onClick={() => href && (window.location.href = href)}
                  className={href ? "cursor-pointer" : undefined}
                  role={href ? "link" : undefined}
                  aria-disabled={!href}
                  tabIndex={href ? 0 : -1}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Pagination table={table} />
    </div>
  )
}
