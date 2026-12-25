import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import {
    AllCommunityModule,
    ModuleRegistry,
    type CellClickedEvent,
    type ColDef,
} from "ag-grid-community";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { HEADER_BASE_CLASS, lightGridTheme } from "../transactions/transactionUtils";

ModuleRegistry.registerModules([AllCommunityModule]);

const PAGE_SIZE_OPTIONS = [6, 10, 20, 50];

const buildPageItems = (
    currentPage: number,
    totalPages: number
): (number | "ellipsis")[] => {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages = new Set<number>([
        1,
        totalPages,
        currentPage - 1,
        currentPage,
        currentPage + 1,
    ]);

    if (currentPage <= 3) {
        pages.add(2);
        pages.add(3);
        pages.add(4);
    }
    if (currentPage >= totalPages - 2) {
        pages.add(totalPages - 1);
        pages.add(totalPages - 2);
        pages.add(totalPages - 3);
    }

    const sorted = Array.from(pages)
        .filter((page) => page >= 1 && page <= totalPages)
        .sort((a, b) => a - b);

    const items: (number | "ellipsis")[] = [];
    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) {
            items.push("ellipsis");
        }
        items.push(page);
    });
    return items;
};

const SkeletonRows: React.FC<{ rows: number }> = ({ rows }) => (
    <div className="divide-y divide-[#F4F1EA]">
        {Array.from({ length: rows }).map((_, index) => (
            <div
                key={index}
                className="flex animate-pulse items-center gap-4 px-4 py-4"
            >
                <span className="h-3.5 w-28 rounded bg-[#F1EDE3]" />
                <span className="h-3.5 flex-1 rounded bg-[#F1EDE3]" />
                <span className="hidden h-6 w-24 rounded-full bg-[#F1EDE3] sm:block" />
                <span className="h-3.5 w-20 rounded bg-[#F1EDE3]" />
            </div>
        ))}
    </div>
);

export interface DataTableShellProps<T> {
    rows: T[];
    columnDefs: ColDef<T>[];
    getRowId: (row: T) => string;
    loading?: boolean;
    filteredCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
    entityLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    onClearFilters?: () => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    onRowClick?: (row: T) => void;
    rowHeight?: number;
    autoFitColumns?: boolean;
    showFooter?: boolean;
    fillHeight?: boolean;
}

export function DataTableShell<T>({
    rows,
    columnDefs,
    getRowId,
    loading = false,
    filteredCount,
    pageSize,
    currentPage,
    totalPages,
    entityLabel,
    emptyTitle,
    emptyDescription,
    onClearFilters,
    onPageChange,
    onPageSizeChange,
    onRowClick,
    rowHeight = 64,
    autoFitColumns = true,
    showFooter = true,
    fillHeight = false,
}: DataTableShellProps<T>) {
    const gridRef = useRef<AgGridReact<T>>(null);

    const fitGridColumns = useCallback(() => {
        if (!autoFitColumns) return;
        gridRef.current?.api?.sizeColumnsToFit();
    }, [autoFitColumns]);

    useEffect(() => {
        window.addEventListener("resize", fitGridColumns);
        return () => window.removeEventListener("resize", fitGridColumns);
    }, [fitGridColumns]);

    useEffect(() => {
        const raf = window.requestAnimationFrame(() => fitGridColumns());
        return () => window.cancelAnimationFrame(raf);
    }, [rows, currentPage, fitGridColumns]);

    const defaultColDef = useMemo<ColDef<T>>(
        () => ({
            sortable: true,
            resizable: true,
            suppressMovable: true,
            headerClass: HEADER_BASE_CLASS,
            cellStyle: { textAlign: "left" },
        }),
        []
    );

    const handleCellClicked = useCallback(
        (event: CellClickedEvent<T>) => {
            if (!event.data || !onRowClick) return;
            onRowClick(event.data);
        },
        [onRowClick]
    );

    const showingStart = filteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const showingEnd = Math.min(filteredCount, currentPage * pageSize);
    const pageItems = buildPageItems(currentPage, totalPages);

    return (
        <div
            className={`overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs ${
                fillHeight ? "flex min-h-0 flex-1 flex-col" : ""
            }`}
        >
            {loading ? (
                <div className={fillHeight ? "min-h-0 flex-1 overflow-auto" : ""}>
                    <SkeletonRows rows={Math.min(pageSize, 6)} />
                </div>
            ) : rows.length === 0 ? (
                <div
                    className={`flex flex-col items-center justify-center gap-3 px-6 py-16 text-center ${
                        fillHeight ? "min-h-0 flex-1" : ""
                    }`}
                >
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[#FCFBF7] text-[#C8C2B6]">
                        <Inbox className="h-6 w-6" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-[#1C1917]">
                            {emptyTitle}
                        </p>
                        <p className="mt-1 max-w-sm text-xs text-[#78716C]">
                            {emptyDescription}
                        </p>
                    </div>
                    {onClearFilters && (
                        <button
                            type="button"
                            onClick={onClearFilters}
                            className="mt-1 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 py-1.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            ) : (
                <div
                    className={
                        fillHeight
                            ? "min-h-0 flex-1 w-full overflow-hidden"
                            : "w-full overflow-x-auto"
                    }
                >
                    <AgGridReact<T>
                        ref={gridRef}
                        theme={lightGridTheme}
                        rowData={rows}
                        columnDefs={columnDefs}
                        defaultColDef={defaultColDef}
                        domLayout={fillHeight ? "normal" : "autoHeight"}
                        rowHeight={rowHeight}
                        headerHeight={46}
                        getRowId={(params) =>
                            params.data ? getRowId(params.data) : ""
                        }
                        onGridReady={fitGridColumns}
                        onCellClicked={handleCellClicked}
                        rowClass={onRowClick ? "cursor-pointer" : undefined}
                        suppressCellFocus
                    />
                </div>
            )}

            {showFooter && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] bg-[#FCFBF7] px-3 py-3 text-xs text-[#78716C] sm:px-5">
                <div>
                    Showing{" "}
                    <span className="font-semibold text-[#1C1917]">
                        {showingStart}–{showingEnd}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-[#1C1917]">
                        {filteredCount}
                    </span>{" "}
                    {entityLabel}
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <label className="flex items-center gap-1.5">
                        <span className="text-[11.5px] text-[#78716C]">Rows</span>
                        <select
                            value={pageSize}
                            onChange={(e) =>
                                onPageSizeChange(Number(e.target.value))
                            }
                            className="h-8 cursor-pointer rounded-lg border border-[#EAE5DA] bg-white px-2 text-[11.5px] font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                        >
                            {PAGE_SIZE_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </label>

                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            aria-label="Previous page"
                            disabled={currentPage <= 1}
                            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>

                        <div className="hidden items-center gap-1 sm:flex">
                            {pageItems.map((item, index) =>
                                item === "ellipsis" ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="grid h-8 w-6 place-items-center text-[#A8A29E]"
                                    >
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => onPageChange(item)}
                                        aria-current={
                                            item === currentPage ? "page" : undefined
                                        }
                                        className={`h-8 min-w-8 cursor-pointer rounded-full px-2 text-xs font-semibold transition ${
                                            item === currentPage
                                                ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                                : "text-[#78716C] hover:bg-[#FAF7F0]"
                                        }`}
                                    >
                                        {item}
                                    </button>
                                )
                            )}
                        </div>

                        <span className="px-1 text-[11.5px] font-semibold tabular-nums text-[#57534E] sm:hidden">
                            {currentPage} / {totalPages}
                        </span>

                        <button
                            type="button"
                            aria-label="Next page"
                            disabled={currentPage >= totalPages}
                            onClick={() =>
                                onPageChange(Math.min(totalPages, currentPage + 1))
                            }
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
            )}
        </div>
    );
}

export default DataTableShell;
