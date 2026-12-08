import { useMemo, useState, type ReactNode } from "react";
import { CaretDown } from "@phosphor-icons/react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/shared/components/ui/pagination";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { cn } from "cn";

export type DataTableColumn<TData> = {
  id: string;
  header: ReactNode;
  cell: (row: TData) => ReactNode;
  className?: string;
  headerClassName?: string;
};

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 25, 50] as const;
const SKELETON_WIDTHS = ["w-3/5", "w-4/5", "w-2/5", "w-3/4", "w-1/2"] as const;

type DataTableProps<TData> = {
  columns: DataTableColumn<TData>[];
  data: TData[];
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  /** When false, all rows render and the pagination footer is hidden. */
  paginated?: boolean;
  /**
   * Server-driven mode: total matching rows across all pages.
   * When set, `data` is treated as the current page only (no client slice).
   */
  totalItems?: number;
  /** Controlled page (1-based). Use with `onPageChange` for server pagination. */
  page?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  getRowId?: (row: TData, index: number) => string;
  emptyMessage?: string;
  className?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  /** When set, clicking a row (outside controls) runs this instead of toggling selection. */
  onRowClick?: (row: TData) => void;
  loading?: boolean;
  /** Number of skeleton rows while loading. Defaults to `pageSize`. */
  skeletonRows?: number;
};

function getPageItems(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

function resolveRowId<TData>(
  row: TData,
  index: number,
  getRowId?: (row: TData, index: number) => string,
) {
  return getRowId?.(row, index) ?? String(index);
}

export function DataTable<TData>({
  columns,
  data,
  pageSize: pageSizeProp = 5,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  paginated = true,
  totalItems,
  page: pageProp,
  onPageChange,
  onPageSizeChange,
  getRowId,
  emptyMessage = "No results.",
  className,
  selectable = true,
  selectedIds: controlledSelectedIds,
  onSelectedIdsChange,
  onRowClick,
  loading = false,
  skeletonRows,
}: DataTableProps<TData>) {
  const serverPaginated = totalItems != null;
  const [uncontrolledPage, setUncontrolledPage] = useState(1);
  const [uncontrolledPageSize, setUncontrolledPageSize] = useState(pageSizeProp);
  const [uncontrolledSelectedIds, setUncontrolledSelectedIds] = useState<
    string[]
  >([]);

  const pageSize = onPageSizeChange ? pageSizeProp : uncontrolledPageSize;
  const page = pageProp ?? uncontrolledPage;

  const selectedIds = controlledSelectedIds ?? uncontrolledSelectedIds;
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const skeletonRowCount = skeletonRows ?? pageSize;
  const itemCount = serverPaginated ? totalItems : data.length;

  function setSelectedIds(ids: string[]) {
    onSelectedIdsChange?.(ids);
    if (controlledSelectedIds === undefined) {
      setUncontrolledSelectedIds(ids);
    }
  }

  function setPage(nextPage: number) {
    onPageChange?.(nextPage);
    if (pageProp === undefined) {
      setUncontrolledPage(nextPage);
    }
  }

  function handlePageSizeChange(nextSize: number) {
    onPageSizeChange?.(nextSize);
    if (!onPageSizeChange) {
      setUncontrolledPageSize(nextSize);
      setUncontrolledPage(1);
      return;
    }
    // When page size is controlled, the parent owns resetting page in the same
    // update as the new limit. Calling onPageChange here races URL-driven
    // parents (second setSearchParams can drop the limit change).
  }

  const totalPages = paginated
    ? Math.max(1, Math.ceil(itemCount / pageSize))
    : 1;
  const currentPage = Math.min(page, totalPages);

  const pageRows = useMemo(() => {
    if (!paginated || serverPaginated) {
      const start = serverPaginated ? (currentPage - 1) * pageSize : 0;
      return data.map((row, index) => {
        const absoluteIndex = start + index;
        return {
          row,
          absoluteIndex,
          id: resolveRowId(row, absoluteIndex, getRowId),
        };
      });
    }

    const start = (currentPage - 1) * pageSize;
    return data.slice(start, start + pageSize).map((row, index) => {
      const absoluteIndex = start + index;
      return {
        row,
        absoluteIndex,
        id: resolveRowId(row, absoluteIndex, getRowId),
      };
    });
  }, [currentPage, data, getRowId, pageSize, paginated, serverPaginated]);

  const pageIds = pageRows.map((item) => item.id);
  const selectedOnPageCount = pageIds.filter((id) =>
    selectedIdSet.has(id),
  ).length;
  const allPageSelected =
    !loading && pageIds.length > 0 && selectedOnPageCount === pageIds.length;
  const somePageSelected =
    !loading &&
    selectedOnPageCount > 0 &&
    selectedOnPageCount < pageIds.length;

  const pageItems = getPageItems(currentPage, totalPages);
  const rangeStart = itemCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(currentPage * pageSize, itemCount);
  const columnCount = columns.length + (selectable ? 1 : 0);

  function toggleAllOnPage(checked: boolean) {
    if (checked) {
      const next = new Set(selectedIds);
      for (const id of pageIds) next.add(id);
      setSelectedIds([...next]);
      return;
    }

    const pageIdSet = new Set(pageIds);
    setSelectedIds(selectedIds.filter((id) => !pageIdSet.has(id)));
  }

  function toggleRow(id: string, checked: boolean) {
    if (checked) {
      if (selectedIdSet.has(id)) return;
      setSelectedIds([...selectedIds, id]);
      return;
    }

    setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="overflow-x-auto rounded-xl border border-border">
        <Table className="[&_th]:border-r [&_th]:border-border [&_th:last-child]:border-r-0 [&_td]:border-r [&_td]:border-border [&_td:last-child]:border-r-0">
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              {selectable ? (
                <TableHead className="h-11 w-12 min-w-12 max-w-12 bg-[#faf6f1]/60 p-0 [&:has([role=checkbox])]:pr-0">
                  <div className="flex size-full items-center justify-center">
                    <Checkbox
                      aria-label="Select all rows on this page"
                      checked={allPageSelected}
                      indeterminate={somePageSelected}
                      onCheckedChange={toggleAllOnPage}
                      disabled={loading || pageIds.length === 0}
                      className="bg-white after:hidden"
                    />
                  </div>
                </TableHead>
              ) : null}
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(
                    "h-11 bg-[#faf6f1]/60 px-4 text-[11px] font-medium text-navy uppercase",
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: skeletonRowCount }, (_, rowIndex) => (
                <TableRow
                  key={`skeleton-${rowIndex}`}
                  className="border-border hover:bg-transparent"
                  aria-hidden
                >
                  {selectable ? (
                    <TableCell className="w-12 min-w-12 max-w-12 p-0">
                      <div className="flex h-full min-h-11 items-center justify-center">
                        <Skeleton className="size-4 rounded-[4px]" />
                      </div>
                    </TableCell>
                  ) : null}
                  {columns.map((column, columnIndex) => (
                    <TableCell
                      key={column.id}
                      className={cn("px-4 py-4", column.className)}
                    >
                      <Skeleton
                        className={cn(
                          "h-4 max-w-full",
                          SKELETON_WIDTHS[
                            (rowIndex + columnIndex) % SKELETON_WIDTHS.length
                          ],
                        )}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : pageRows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="h-24 border-r-0 px-4 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              pageRows.map(({ row, id }) => {
                const isSelected = selectedIdSet.has(id);

                return (
                  <TableRow
                    key={id}
                    data-state={isSelected ? "selected" : undefined}
                    className={cn(
                      "border-border transition-colors duration-200 ease-out hover:bg-[#faf6f1]/60 data-[state=selected]:bg-[#faf6f1]/60",
                      (onRowClick || selectable) && "cursor-pointer",
                      isSelected && "hover:bg-[#faf6f1]/60",
                    )}
                    onClick={
                      onRowClick || selectable
                        ? (event) => {
                            const target = event.target as HTMLElement;
                            if (
                              target.closest(
                                "button, a, input, [data-slot='checkbox'], [role='menuitem']",
                              )
                            ) {
                              return;
                            }
                            if (onRowClick) {
                              onRowClick(row);
                              return;
                            }
                            toggleRow(id, !isSelected);
                          }
                        : undefined
                    }
                  >
                    {selectable ? (
                      <TableCell className="w-12 min-w-12 max-w-12 p-0 [&:has([role=checkbox])]:pr-0">
                        <div className="flex h-full min-h-11 items-center justify-center">
                          <Checkbox
                            aria-label="Select row"
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              toggleRow(id, checked)
                            }
                            className="bg-white after:hidden"
                          />
                        </div>
                      </TableCell>
                    ) : null}
                    {columns.map((column) => (
                      <TableCell
                        key={column.id}
                        className={cn("px-4 py-4", column.className)}
                      >
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {paginated ? (
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-3">
          <p className="justify-self-start text-sm text-muted-foreground">
            {loading
              ? "Loading…"
              : selectable && selectedIds.length > 0
                ? `${selectedIds.length} selected · `
                : null}
            {loading
              ? null
              : itemCount === 0
                ? "Showing 0 results"
                : `Showing ${rangeStart}–${rangeEnd} of ${itemCount}`}
          </p>

          <Pagination className="mx-0 w-auto justify-self-center">
            <PaginationContent className="gap-1">
              <PaginationItem>
                <PaginationPrevious
                  className="h-8 rounded-md px-2.5 text-sm text-muted-foreground hover:bg-[#faf6f1] hover:text-foreground"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={loading || currentPage <= 1}
                />
              </PaginationItem>

              {pageItems.map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis className="size-8 text-muted-foreground" />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === currentPage}
                      className={cn(
                        "size-8 rounded-md",
                        item === currentPage
                          ? "bg-[#faf6f1] font-medium text-foreground hover:bg-[#faf6f1]"
                          : "text-muted-foreground hover:bg-[#faf6f1]/70 hover:text-foreground",
                        loading && "pointer-events-none opacity-50",
                      )}
                      onClick={() => {
                        if (loading) return;
                        setPage(item);
                      }}
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  className="h-8 rounded-md px-2.5 text-sm text-muted-foreground hover:bg-[#faf6f1] hover:text-foreground"
                  onClick={() =>
                    setPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={loading || currentPage >= totalPages}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>

          <div className="flex items-center justify-self-start gap-2 sm:justify-self-end">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={loading}
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={loading}
                    className="h-8 gap-1.5 rounded-md border-border bg-background px-3 font-medium shadow-none"
                  />
                }
              >
                {pageSize}
                <CaretDown className="size-3.5 opacity-60" weight="bold" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-20">
                {pageSizeOptions.map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => handlePageSizeChange(option)}
                  >
                    {option}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ) : null}
    </div>
  );
}
