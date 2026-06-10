import { ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react'
import { useState } from 'react'
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type PaginationState,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'

export function DataTable<TData>({
  columns,
  data,
  emptyState,
  initialPageSize = 8,
}: {
  columns: Array<ColumnDef<TData>>
  data: TData[]
  emptyState?: ReactNode
  initialPageSize?: number
}) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    columns,
    data,
    state: {
      sorting,
      pagination,
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  if (!data.length && emptyState) {
    return <>{emptyState}</>
  }

  const pageCount = table.getPageCount()
  const from = pagination.pageIndex * pagination.pageSize + 1
  const to = Math.min((pagination.pageIndex + 1) * pagination.pageSize, data.length)

  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[color:var(--border-soft)] bg-[color:var(--surface-strong)] shadow-[0_8px_22px_rgba(18,40,35,0.04)] sm:rounded-[var(--radius-xl)]">
      <div className="overflow-x-auto">
        <table className="min-w-[760px] border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-[linear-gradient(180deg,#fbfefd,#f5f8f7)]">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort()
                  const sortState = header.column.getIsSorted()

                  return (
                    <th
                      key={header.id}
                      className="px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[color:var(--text-muted)] sm:px-4"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          className="inline-flex items-center gap-1.5 text-left transition-colors hover:text-[color:var(--text-primary)]"
                          onClick={header.column.getToggleSortingHandler()}
                          type="button"
                        >
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                          <ChevronsUpDown className="h-3.5 w-3.5" />
                          {sortState ? <span className="text-[9px]">{sortState === 'asc' ? '↑' : '↓'}</span> : null}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, index) => (
              <tr
                key={row.id}
                className={cn(
                  'border-t border-[color:var(--border-soft)] text-sm text-[color:var(--text-secondary)] transition-colors',
                  index % 2 === 0 ? 'bg-white' : 'bg-[color:var(--surface-muted)]/70',
                  'hover:bg-[rgba(15,124,114,0.035)]',
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-3 align-top sm:px-4 sm:py-3.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[color:var(--border-soft)] bg-[color:var(--surface-muted)]/65 px-3 py-3 text-sm sm:px-4 md:flex-row md:items-center md:justify-between">
        <div className="text-[13px] text-[color:var(--text-secondary)]">
          {data.length ? `Показано ${from}-${to} из ${data.length}` : 'Нет данных'}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="h-10 min-w-28 flex-1 rounded-[14px] border border-[color:var(--border-soft)] bg-white px-3 text-sm text-[color:var(--text-secondary)] sm:flex-none"
            value={pagination.pageSize}
            onChange={(event) => table.setPageSize(Number(event.target.value))}
          >
            {[8, 12, 20].map((size) => (
              <option key={size} value={size}>
                {size} строк
              </option>
            ))}
          </select>
          <div className="text-[13px] text-[color:var(--text-secondary)]">
            {pageCount ? `Страница ${pagination.pageIndex + 1} из ${pageCount}` : 'Страница 1 из 1'}
          </div>
          <Button
            disabled={!table.getCanPreviousPage()}
            size="sm"
            type="button"
            variant="secondary"
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            disabled={!table.getCanNextPage()}
            size="sm"
            type="button"
            variant="secondary"
            onClick={() => table.nextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
