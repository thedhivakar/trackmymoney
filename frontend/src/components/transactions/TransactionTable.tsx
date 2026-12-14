import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";
import { AgGridReact } from "ag-grid-react";
import {
    AllCommunityModule,
    ModuleRegistry,
    type CellClickedEvent,
    type ColDef,
    type ICellRendererParams,
} from "ag-grid-community";
import {
    ArrowLeftRight,
    ChevronLeft,
    ChevronRight,
    Eye,
    Inbox,
    MoreHorizontal,
    Pencil,
    Trash2,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import type { Transaction } from "../../types/finance";
import { CheckboxBox } from "./CheckboxBox";
import {
    CATEGORY_META,
    HEADER_BASE_CLASS,
    formatSpacedINR,
    lightGridTheme,
    parseDateToLocalDate,
} from "./transactionUtils";

ModuleRegistry.registerModules([AllCommunityModule]);

interface OpenMenuState {
    transaction: Transaction;
    top: number;
    left: number;
}

export interface TransactionTableProps {
    loading: boolean;
    transactions: Transaction[];
    filteredCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
    dense?: boolean;
    selectedIds: Set<string>;
    onToggleRowSelection: (id: string) => void;
    onToggleSelectAllPageRows: () => void;
    onViewTransaction: (transaction: Transaction) => void;
    onEditTransaction: (transaction: Transaction) => void;
    onDeleteTransaction: (id: string) => void;
    onClearFilters?: () => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
}

const PAGE_SIZE_OPTIONS = [6, 10, 20, 50];

const TYPE_META: Record<
    Transaction["type"],
    { label: string; badge: string }
> = {
    expense: {
        label: "Expense",
        badge: "border border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
    },
    income: {
        label: "Income",
        badge: "border border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
    },
    transaction: {
        label: "Transfer",
        badge: "border border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
    },
};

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
                <span className="h-4 w-4 rounded bg-[#F1EDE3]" />
                <span className="h-3.5 w-24 rounded bg-[#F1EDE3]" />
                <span className="h-3.5 flex-1 rounded bg-[#F1EDE3]" />
                <span className="hidden h-6 w-24 rounded-full bg-[#F1EDE3] sm:block" />
                <span className="hidden h-3.5 w-20 rounded bg-[#F1EDE3] md:block" />
                <span className="h-3.5 w-16 rounded bg-[#F1EDE3]" />
            </div>
        ))}
    </div>
);

export const TransactionTable: React.FC<TransactionTableProps> = ({
    loading,
    transactions,
    filteredCount,
    pageSize,
    currentPage,
    totalPages,
    dense = false,
    selectedIds,
    onToggleRowSelection,
    onToggleSelectAllPageRows,
    onViewTransaction,
    onEditTransaction,
    onDeleteTransaction,
    onClearFilters,
    onPageChange,
    onPageSizeChange,
}) => {
    const gridRef = useRef<AgGridReact<Transaction>>(null);

    const [openMenu, setOpenMenu] = useState<OpenMenuState | null>(null);

    const fitGridColumns = useCallback(() => {
        gridRef.current?.api?.sizeColumnsToFit();
    }, []);

    useEffect(() => {
        window.addEventListener("resize", fitGridColumns);

        return () => {
            window.removeEventListener("resize", fitGridColumns);
        };
    }, [fitGridColumns]);

    useEffect(() => {
        const raf = window.requestAnimationFrame(() => {
            fitGridColumns();
        });

        return () => window.cancelAnimationFrame(raf);
    }, [transactions, currentPage, fitGridColumns]);

    useEffect(() => {
        if (!openMenu) return;

        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;

            if (
                target &&
                !target.closest("[data-row-menu]") &&
                !target.closest("[data-row-menu-popup]")
            ) {
                setOpenMenu(null);
            }
        };

        const handleScrollOrResize = () => setOpenMenu(null);

        document.addEventListener("mousedown", handleOutsideClick);
        window.addEventListener("scroll", handleScrollOrResize, true);
        window.addEventListener("resize", handleScrollOrResize);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            window.removeEventListener("scroll", handleScrollOrResize, true);
            window.removeEventListener("resize", handleScrollOrResize);
        };
    }, [openMenu]);

    const allPageRowsSelected = useMemo(
        () =>
            transactions.length > 0 &&
            transactions.every((tx) => selectedIds.has(tx.id)),
        [transactions, selectedIds]
    );

    const toggleRowMenu = useCallback(
        (row: Transaction, buttonEl: HTMLButtonElement) => {
            const rect = buttonEl.getBoundingClientRect();
            const menuWidth = 190;

            const left = Math.max(
                12,
                Math.min(
                    window.innerWidth - menuWidth - 12,
                    rect.right - menuWidth
                )
            );

            const top = Math.min(window.innerHeight - 200, rect.bottom + 6);

            setOpenMenu((prev) =>
                prev?.transaction.id === row.id
                    ? null
                    : {
                          transaction: row,
                          top,
                          left,
                      }
            );
        },
        []
    );

    const dateComparator = useCallback((a: string, b: string) => {
        const ta = parseDateToLocalDate(a)?.getTime() ?? 0;
        const tb = parseDateToLocalDate(b)?.getTime() ?? 0;
        return ta - tb;
    }, []);

    const columnDefs = useMemo<ColDef<Transaction>[]>(
        () => [
            {
                colId: "select",
                headerName: "",
                field: "id",
                width: 46,
                minWidth: 46,
                maxWidth: 46,
                pinned: "left",
                sortable: false,
                filter: false,
                resizable: false,
                headerComponent: () => (
                    <div className="flex h-full w-full items-center justify-center">
                        <CheckboxBox
                            ariaLabel="Select all rows on page"
                            checked={allPageRowsSelected}
                            onChange={onToggleSelectAllPageRows}
                        />
                    </div>
                ),
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const id = params.data?.id ?? "";
                    const checked = selectedIds.has(id);

                    return (
                        <div className="flex h-full w-full items-center justify-center">
                            <CheckboxBox
                                ariaLabel={`Select ${params.data?.title ?? "transaction"}`}
                                checked={checked}
                                onChange={() =>
                                    id && onToggleRowSelection(id)
                                }
                            />
                        </div>
                    );
                },
            },
            {
                headerName: "DATE",
                field: "date",
                minWidth: 140,
                flex: 1,
                sort: "desc",
                comparator: dateComparator,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full flex-col justify-center leading-snug">
                            <span className="text-[13px] font-medium text-[#1C1917]">
                                {row.date}
                            </span>
                            <span className="text-[11.5px] text-[#78716C]">
                                {row.time}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "DESCRIPTION",
                field: "title",
                minWidth: 195,
                flex: 1.5,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full flex-col justify-center leading-snug">
                            <span className="truncate text-[13px] font-semibold text-[#1C1917]">
                                {row.title}
                            </span>
                            <span className="truncate text-[11.5px] text-[#78716C]">
                                {row.subtitle}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "CATEGORY",
                field: "category",
                minWidth: 165,
                flex: 1.1,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const row = params.data;
                    if (!row) return null;

                    if (row.type === "transaction") {
                        return (
                            <div className="flex h-full items-center">
                                <span className="inline-flex min-w-[112px] items-center justify-center gap-1.5 rounded-full border border-[#E7E2D8] bg-[#F5F2EB] px-2.5 py-1 text-[11.5px] font-medium leading-none text-[#57534E]">
                                    <ArrowLeftRight className="h-3.5 w-3.5" />
                                    <span>Transfer</span>
                                </span>
                            </div>
                        );
                    }

                    const category = row.category;
                    if (!category) return null;

                    const meta =
                        CATEGORY_META[category] ?? CATEGORY_META.Shopping;

                    const CategoryIcon = meta.icon;

                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex min-w-[112px] items-center justify-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium leading-none ${meta.badge}`}
                            >
                                <CategoryIcon className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{category}</span>
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "ACCOUNT",
                field: "account",
                minWidth: 135,
                flex: 1,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const row = params.data;
                    const account = row?.account;

                    if (!row || !account) return null;

                    const toAccount = row.toAccount?.trim();
                    const isTransfer = row.type === "transaction";

                    return (
                        <div className="flex h-full items-center">
                            <span className="truncate text-[13px] font-normal text-[#44403C] no-underline">
                                {account}
                                {isTransfer && toAccount ? (
                                    <span className="text-[#9A6B0A]">
                                        {" → "}
                                        {toAccount}
                                    </span>
                                ) : null}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "AMOUNT",
                field: "amount",
                minWidth: 140,
                flex: 1,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const row = params.data;
                    if (!row) return null;

                    const isTransfer = row.type === "transaction";
                    const isExpense = !isTransfer && row.amount < 0;

                    const AmountIcon = isTransfer
                        ? ArrowLeftRight
                        : isExpense
                          ? TrendingDown
                          : TrendingUp;

                    const tone = isTransfer
                        ? "text-[#9A6B0A]"
                        : isExpense
                          ? "text-[#A3201A]"
                          : "text-[#0B4F3A]";

                    return (
                        <div className="flex h-full items-center gap-1.5">
                            <AmountIcon
                                className={`h-3.5 w-3.5 shrink-0 ${tone}`}
                            />
                            <span
                                className={`text-[13.5px] font-bold tabular-nums ${tone}`}
                            >
                                {formatSpacedINR(row.amount)}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "TYPE",
                field: "type",
                minWidth: 105,
                flex: 0.8,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const type = params.data?.type;
                    if (!type) return null;

                    const meta = TYPE_META[type] ?? {
                        label: type,
                        badge: "border border-[#E7E2D8] bg-[#F3F1EC] text-[#57534E]",
                    };

                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex min-w-[78px] items-center justify-center rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ${meta.badge}`}
                            >
                                {meta.label}
                            </span>
                        </div>
                    );
                },
            },
            {
                colId: "actions",
                headerName: "",
                width: 58,
                minWidth: 58,
                maxWidth: 58,
                pinned: "right",
                sortable: false,
                filter: false,
                resizable: false,
                cellRenderer: (
                    params: ICellRendererParams<Transaction>
                ) => {
                    const row = params.data;
                    if (!row) return null;

                    const isOpen =
                        openMenu?.transaction.id === row.id;

                    return (
                        <div
                            data-row-menu
                            className="flex h-full w-full items-center justify-center"
                        >
                            <button
                                type="button"
                                aria-label="Row actions"
                                aria-expanded={isOpen}
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                }}
                                onMouseDown={(e) => {
                                    e.stopPropagation();
                                }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleRowMenu(row, e.currentTarget);
                                }}
                                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition ${
                                    isOpen
                                        ? "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                        : "border-transparent text-[#78716C] hover:border-[#EAE5DA] hover:bg-[#FAF7F0] hover:text-[#1C1917]"
                                }`}
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </button>
                        </div>
                    );
                },
            },
        ],
        [
            allPageRowsSelected,
            onToggleSelectAllPageRows,
            selectedIds,
            onToggleRowSelection,
            openMenu,
            toggleRowMenu,
            dateComparator,
        ]
    );

    const defaultColDef = useMemo<ColDef<Transaction>>(
        () => ({
            sortable: true,
            resizable: true,
            suppressMovable: true,
            headerClass: HEADER_BASE_CLASS,
        }),
        []
    );

    const handleCellClicked = useCallback(
        (event: CellClickedEvent<Transaction>) => {
            const colId = event.column.getColId();

            if (
                colId === "select" ||
                colId === "actions" ||
                !event.data
            ) {
                return;
            }

            onViewTransaction(event.data);
        },
        [onViewTransaction]
    );

    const handleGridReady = useCallback(() => {
        fitGridColumns();
    }, [fitGridColumns]);

    const showingStart =
        filteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;

    const showingEnd = Math.min(
        filteredCount,
        currentPage * pageSize
    );

    const rowHeight = dense ? 52 : 64;

    const pageItems = buildPageItems(currentPage, totalPages);

    return (
        <>
            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                {loading ? (
                    <SkeletonRows rows={Math.min(pageSize, 6)} />
                ) : transactions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        <span className="grid h-12 w-12 place-items-center rounded-full bg-[#FCFBF7] text-[#C8C2B6]">
                            <Inbox className="h-6 w-6" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-[#1C1917]">
                                No transactions found
                            </p>
                            <p className="mt-1 max-w-sm text-xs text-[#78716C]">
                                {filteredCount === 0 && onClearFilters
                                    ? "Try adjusting your filters or add a new transaction to get started."
                                    : "Add your first transaction to start tracking your money."}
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
                    <div className="w-full">
                        <AgGridReact<Transaction>
                            ref={gridRef}
                            theme={lightGridTheme}
                            rowData={transactions}
                            columnDefs={columnDefs}
                            defaultColDef={defaultColDef}
                            domLayout="autoHeight"
                            rowHeight={rowHeight}
                            headerHeight={46}
                            getRowId={(params) => params.data.id}
                            onGridReady={handleGridReady}
                            onCellClicked={handleCellClicked}
                            rowClass="cursor-pointer"
                            suppressCellFocus
                        />
                    </div>
                )}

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
                        transactions
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <label className="flex items-center gap-1.5">
                            <span className="text-[11.5px] text-[#78716C]">
                                Rows
                            </span>

                            <select
                                value={pageSize}
                                onChange={(e) =>
                                    onPageSizeChange(
                                        Number(e.target.value)
                                    )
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
                                onClick={() =>
                                    onPageChange(
                                        Math.max(1, currentPage - 1)
                                    )
                                }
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
                                            onClick={() =>
                                                onPageChange(item)
                                            }
                                            aria-current={
                                                item === currentPage
                                                    ? "page"
                                                    : undefined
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
                                    onPageChange(
                                        Math.min(
                                            totalPages,
                                            currentPage + 1
                                        )
                                    )
                                }
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {openMenu &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        data-row-menu-popup
                        style={{
                            top: `${openMenu.top}px`,
                            left: `${openMenu.left}px`,
                            width: "178px",
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="font-inter fixed z-[9999] rounded-xl border border-[#EAE5DA] bg-white p-1 text-xs shadow-xl"
                    >
                        <button
                            type="button"
                            onClick={() => {
                                const targetTx = openMenu.transaction;
                                setOpenMenu(null);
                                onViewTransaction(targetTx);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-stone-700 transition hover:bg-[#FAF7F0]"
                        >
                            <Eye className="h-3.5 w-3.5 text-stone-500" />
                            <span>View Details</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                const targetTx = openMenu.transaction;
                                setOpenMenu(null);
                                onEditTransaction(targetTx);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-stone-700 transition hover:bg-[#FAF7F0]"
                        >
                            <Pencil className="h-3.5 w-3.5 text-stone-500" />
                            <span>Edit</span>
                        </button>

                        <div className="my-1 border-t border-[#F1EDE3]" />

                        <button
                            type="button"
                            onClick={() => {
                                const targetId = openMenu.transaction.id;
                                setOpenMenu(null);
                                onDeleteTransaction(targetId);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[#A3201A] transition hover:bg-[#FBEAE8]"
                        >
                            <Trash2 className="h-3.5 w-3.5 text-[#A3201A]" />
                            <span>Delete</span>
                        </button>
                    </div>,
                    document.body
                )}
        </>
    );
};

export default TransactionTable;
