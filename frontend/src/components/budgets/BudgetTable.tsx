import React, { useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { Pencil, Trash2 } from "lucide-react";
import { CATEGORY_META } from "../transactions/transactionUtils";
import { DataTableShell } from "../ui/DataTableShell";
import {
    type Budget,
    type BudgetProgress,
    formatSpacedINR,
} from "./budgetsUtils";

export interface BudgetTableRow {
    budget: Budget;
    spent: number;
    progress: BudgetProgress;
}

export interface BudgetTableProps {
    rows: BudgetTableRow[];
    filteredCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
    onStartEdit: (budget: Budget) => void;
    onRemove: (budget: Budget) => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    onClearFilters?: () => void;
}

const STATUS_STYLES = {
    safe: {
        bar: "bg-[#0B4F3A]",
        badge: "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]",
        label: "On track",
        value: "text-[#0B4F3A]",
    },
    warning: {
        bar: "bg-[#B45309]",
        badge: "border-[#F4D9A6] bg-[#FDF3D7] text-[#9A6B0A]",
        label: "Getting close",
        value: "text-[#9A6B0A]",
    },
    over: {
        bar: "bg-[#A3201A]",
        badge: "border-[#F0C4C0] bg-[#FBEAE8] text-[#A3201A]",
        label: "Over budget",
        value: "text-[#A3201A]",
    },
} as const;

export const BudgetTable: React.FC<BudgetTableProps> = ({
    rows,
    filteredCount,
    pageSize,
    currentPage,
    totalPages,
    onStartEdit,
    onRemove,
    onPageChange,
    onPageSizeChange,
    onClearFilters,
}) => {
    const columnDefs = useMemo<ColDef<BudgetTableRow>[]>(
        () => [
            {
                headerName: "CATEGORY",
                field: "budget.category",
                minWidth: 190,
                flex: 1.4,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;
                    const meta =
                        CATEGORY_META[row.budget.category] ?? CATEGORY_META.Shopping;
                    const Icon = meta.icon;

                    return (
                        <div className="flex h-full items-center gap-2.5">
                            <span
                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                            >
                                <Icon className="h-4 w-4" />
                            </span>
                            <span className="truncate text-[13px] font-semibold text-[#1C1917]">
                                {row.budget.category}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "MONTHLY LIMIT",
                field: "budget.limit",
                minWidth: 140,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <span className="text-[13px] font-semibold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(row.budget.limit)}
                        </span>
                    );
                },
            },
            {
                headerName: "SPENT",
                field: "spent",
                minWidth: 125,
                flex: 0.9,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <span className="text-[13px] font-semibold tabular-nums text-[#A3201A]">
                            {formatSpacedINR(row.spent)}
                        </span>
                    );
                },
            },
            {
                headerName: "REMAINING",
                field: "progress.remaining",
                minWidth: 130,
                flex: 0.9,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;
                    const negative = row.progress.remaining < 0;

                    return (
                        <span
                            className={`text-[13px] font-semibold tabular-nums ${
                                negative ? "text-[#A3201A]" : "text-[#0B4F3A]"
                            }`}
                        >
                            {negative ? "-" : ""}
                            {formatSpacedINR(Math.abs(row.progress.remaining))}
                        </span>
                    );
                },
            },
            {
                headerName: "PROGRESS",
                field: "progress.percent",
                minWidth: 155,
                flex: 1.1,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;
                    const styles = STATUS_STYLES[row.progress.status];
                    const width = Math.min(100, Math.max(0, row.progress.percent));

                    return (
                        <div className="flex h-full min-w-0 items-center gap-2">
                            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[#EFECE4]">
                                <div
                                    className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
                                    style={{ width: `${width}%` }}
                                />
                            </div>
                            <span
                                className={`w-9 shrink-0 text-right text-[12px] font-semibold tabular-nums ${styles.value}`}
                            >
                                {row.progress.percent}%
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "STATUS",
                field: "progress.status",
                minWidth: 130,
                flex: 0.9,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;
                    const styles = STATUS_STYLES[row.progress.status];

                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex min-w-[104px] items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${styles.badge}`}
                            >
                                {styles.label}
                            </span>
                        </div>
                    );
                },
            },
            {
                colId: "actions",
                headerName: "",
                width: 92,
                minWidth: 92,
                maxWidth: 92,
                pinned: "right",
                sortable: false,
                filter: false,
                resizable: false,
                cellRenderer: (params: ICellRendererParams<BudgetTableRow>) => {
                    const row = params.data;
                    if (!row) return null;

                    return (
                        <div className="flex h-full items-center justify-center gap-1">
                            <button
                                type="button"
                                onClick={() => onStartEdit(row.budget)}
                                aria-label={`Edit ${row.budget.category} budget`}
                                title={`Edit ${row.budget.category} budget`}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onRemove(row.budget)}
                                aria-label={`Remove ${row.budget.category} budget`}
                                title={`Remove ${row.budget.category} budget`}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8]"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    );
                },
            },
        ],
        [onStartEdit, onRemove]
    );

    return (
        <DataTableShell<BudgetTableRow>
            rows={rows}
            columnDefs={columnDefs}
            getRowId={(row) => row.budget.id}
            filteredCount={filteredCount}
            pageSize={pageSize}
            currentPage={currentPage}
            totalPages={totalPages}
            entityLabel="budgets"
            emptyTitle="No budgets found"
            emptyDescription="Try a different search term, or add a new budget."
            onClearFilters={onClearFilters}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
        />
    );
};

export default BudgetTable;
