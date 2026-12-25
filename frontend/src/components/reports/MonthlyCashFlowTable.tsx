import React, { useCallback, useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { ArrowDownRight, ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import { DataTableShell } from "../ui/DataTableShell";
import {
    type CashFlowMonthRow,
    formatINR,
} from "./reportUtils";

const formatAmount = (amount: number): string => formatINR(Math.abs(amount));

export interface MonthlyCashFlowTableProps {
    loading: boolean;
    rows: CashFlowMonthRow[];
    effectiveYear: string;
}

const MonthChange: React.FC<{ change: number | null }> = ({ change }) => {
    if (change === null) {
        return <span className="text-[#C8C2B6]">—</span>;
    }

    if (change === 0) {
        return <span className="text-[#78716C]">0%</span>;
    }

    const isUp = change > 0;
    const Icon = isUp ? ArrowUpRight : ArrowDownRight;

    return (
        <span
            className={`inline-flex items-center gap-0.5 font-semibold ${
                isUp ? "text-[#A3201A]" : "text-[#0B4F3A]"
            }`}
        >
            <Icon className="h-3 w-3" />
            {Math.abs(change)}%
        </span>
    );
};

export const MonthlyCashFlowTable: React.FC<MonthlyCashFlowTableProps> = ({
    loading,
    rows,
    effectiveYear,
}) => {
    const columnDefs = useMemo<ColDef<CashFlowMonthRow>[]>(
        () => [
            {
                field: "month",
                headerName: "Month",
                flex: 1.2,
                minWidth: 100,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <div className="flex h-full items-center">
                        <span className="font-medium text-[#1C1917]">
                            {p.data?.month ?? ""}
                        </span>
                    </div>
                ),
            },
            {
                field: "income",
                headerName: "Income",
                flex: 1,
                minWidth: 115,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <div className="flex h-full items-center">
                        <span className="inline-flex items-center gap-1.5 font-bold tabular-nums text-[#0B4F3A]">
                            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                            {formatAmount(p.data?.income ?? 0)}
                        </span>
                    </div>
                ),
            },
            {
                field: "expense",
                headerName: "Expense",
                flex: 1,
                minWidth: 115,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <div className="flex h-full items-center">
                        <span className="inline-flex items-center gap-1.5 font-bold tabular-nums text-[#A3201A]">
                            <TrendingDown className="h-3.5 w-3.5 shrink-0" />
                            {formatAmount(p.data?.expense ?? 0)}
                        </span>
                    </div>
                ),
            },
            {
                field: "net",
                headerName: "Net",
                flex: 1,
                minWidth: 115,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => {
                    const net = p.data?.net ?? 0;
                    const Icon = net < 0 ? TrendingDown : TrendingUp;
                    return (
                        <div className="flex h-full items-center">
                            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-[#1C1917]">
                                <Icon className="h-3.5 w-3.5 shrink-0 text-[#57534E]" />
                                {formatAmount(net)}
                            </span>
                        </div>
                    );
                },
            },
            {
                field: "savingsRate",
                headerName: "Rate",
                flex: 0.8,
                minWidth: 90,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => {
                    const rate = p.data?.savingsRate ?? 0;
                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`font-bold tabular-nums ${
                                    rate < 0 ? "text-[#A3201A]" : "text-[#9A6B0A]"
                                }`}
                            >
                                {rate}%
                            </span>
                        </div>
                    );
                },
            },
            {
                field: "expenseChange",
                headerName: "Vs Prev",
                flex: 0.7,
                minWidth: 80,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <div className="flex h-full items-center">
                        <MonthChange change={p.data?.expenseChange ?? null} />
                    </div>
                ),
            },
        ],
        []
    );

    const getRowId = useCallback((row: CashFlowMonthRow) => row.month, []);

    return (
        <div className="space-y-3">
            <DataTableShell<CashFlowMonthRow>
                rows={rows}
                columnDefs={columnDefs}
                getRowId={getRowId}
                loading={loading}
                filteredCount={rows.length}
                pageSize={Math.max(rows.length, 1)}
                currentPage={1}
                totalPages={1}
                entityLabel="months"
                emptyTitle="No monthly records"
                emptyDescription={
                    effectiveYear !== "all"
                        ? `No monthly records found for ${effectiveYear}.`
                        : "No monthly records available."
                }
                onPageChange={() => {}}
                onPageSizeChange={() => {}}
                rowHeight={64}
            />
        </div>
    );
};

export default MonthlyCashFlowTable;
