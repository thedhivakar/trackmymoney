import React, { useCallback, useMemo } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { DataTableShell } from "../ui/DataTableShell";
import {
    type CashFlowMonthRow,
    formatSpacedINR,
} from "./reportUtils";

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
    const totals = rows.reduce(
        (acc, row) => ({
            income: acc.income + row.income,
            expense: acc.expense + row.expense,
            net: acc.net + row.net,
        }),
        { income: 0, expense: 0, net: 0 }
    );

    const columnDefs = useMemo<ColDef<CashFlowMonthRow>[]>(
        () => [
            { field: "month", headerName: "Month", flex: 1.4, minWidth: 140, cellClass: "font-medium text-[#1C1917]" },
            {
                field: "income",
                headerName: "Income",
                flex: 1,
                minWidth: 140,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <span className="tabular-nums text-[#0B4F3A]">+{formatSpacedINR(p.data?.income ?? 0)}</span>
                ),
            },
            {
                field: "expense",
                headerName: "Expense",
                flex: 1,
                minWidth: 140,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <span className="tabular-nums text-[#A3201A]">-{formatSpacedINR(p.data?.expense ?? 0)}</span>
                ),
            },
            {
                field: "net",
                headerName: "Net",
                flex: 1,
                minWidth: 140,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => {
                    const net = p.data?.net ?? 0;
                    return (
                        <span className={`font-semibold tabular-nums ${net < 0 ? "text-[#A3201A]" : "text-[#1C1917]"}`}>
                            {net < 0 ? "-" : "+"}{formatSpacedINR(net)}
                        </span>
                    );
                },
            },
            {
                field: "savingsRate",
                headerName: "Savings Rate",
                flex: 0.9,
                minWidth: 120,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => {
                    const rate = p.data?.savingsRate ?? 0;
                    return <span className={`tabular-nums ${rate < 0 ? "text-[#A3201A]" : "text-[#9A6B0A]"}`}>{rate}%</span>;
                },
            },
            {
                field: "expenseChange",
                headerName: "Vs Prev",
                flex: 0.8,
                minWidth: 110,
                cellRenderer: (p: ICellRendererParams<CashFlowMonthRow>) => (
                    <MonthChange change={p.data?.expenseChange ?? null} />
                ),
            },
        ],
        []
    );

    const getRowId = useCallback((row: CashFlowMonthRow) => row.month, []);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">Monthly Cash Flow</h2>
                    <p className="mt-0.5 text-[11px] text-[#78716C]">
                        {rows.length} month{rows.length === 1 ? "" : "s"} of detailed income and spending
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {effectiveYear !== "all" && (
                        <span className="rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A6B0A]">
                            {effectiveYear}
                        </span>
                    )}
                    {rows.length > 0 && (
                        <span className="rounded-full border border-[#EAE5DA] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#78716C]">
                            Net {totals.net < 0 ? "-" : "+"}
                            {formatSpacedINR(totals.net)}
                        </span>
                    )}
                </div>
            </div>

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
                rowHeight={52}
                showFooter={false}
            />

        </div>
    );
};

export default MonthlyCashFlowTable;
