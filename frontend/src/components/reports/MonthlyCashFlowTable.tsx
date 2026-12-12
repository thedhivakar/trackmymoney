import React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    Inbox,
    Loader2,
} from "lucide-react";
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
                isUp ? "text-[#C8372D]" : "text-[#1B5E3A]"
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
    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center gap-2 rounded-2xl border border-[#EAE5DA] bg-white text-xs text-[#78716C]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating report...</span>
            </div>
        );
    }

    const totals = rows.reduce(
        (acc, row) => ({
            income: acc.income + row.income,
            expense: acc.expense + row.expense,
            net: acc.net + row.net,
        }),
        { income: 0, expense: 0, net: 0 }
    );
    const totalSavingsRate =
        totals.income > 0
            ? Math.round((totals.net / totals.income) * 100)
            : 0;

    return (
        <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Monthly Cash Flow
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#78716C]">
                        {rows.length} month{rows.length === 1 ? "" : "s"} of
                        detailed income and spending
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

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead>
                        <tr className="border-b border-[#EFECE4] bg-[#FCFBF7] text-[11px] font-semibold tracking-[0.05em] text-[#736E5E] uppercase">
                            <th className="px-5 py-3">Month</th>
                            <th className="px-5 py-3">Income</th>
                            <th className="px-5 py-3">Expense</th>
                            <th className="px-5 py-3">Net</th>
                            <th className="px-5 py-3">Savings Rate</th>
                            <th className="px-5 py-3 text-right">vs Prev</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-5 py-10">
                                    <div className="flex flex-col items-center gap-2 text-[#78716C]">
                                        <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                                        <span>
                                            {effectiveYear !== "all"
                                                ? `No monthly records found for ${effectiveYear}.`
                                                : "No monthly records available."}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            rows.map((row) => (
                                <tr key={row.month} className="hover:bg-[#FAF7F0]">
                                    <td className="px-5 py-3.5 font-medium text-[#1C1917]">
                                        {row.month}
                                    </td>
                                    <td className="px-5 py-3.5 tabular-nums text-[#1B5E3A]">
                                        +{formatSpacedINR(row.income)}
                                    </td>
                                    <td className="px-5 py-3.5 tabular-nums text-[#C8372D]">
                                        -{formatSpacedINR(row.expense)}
                                    </td>
                                    <td
                                        className={`px-5 py-3.5 font-semibold tabular-nums ${
                                            row.net < 0
                                                ? "text-[#C8372D]"
                                                : "text-[#1C1917]"
                                        }`}
                                    >
                                        {row.net < 0 ? "-" : "+"}
                                        {formatSpacedINR(row.net)}
                                    </td>
                                    <td
                                        className={`px-5 py-3.5 tabular-nums ${
                                            row.savingsRate < 0
                                                ? "text-[#C8372D]"
                                                : "text-[#9A6B0A]"
                                        }`}
                                    >
                                        {row.savingsRate}%
                                    </td>
                                    <td className="px-5 py-3.5 text-right tabular-nums">
                                        <MonthChange
                                            change={row.expenseChange}
                                        />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {rows.length > 0 && (
                        <tfoot>
                            <tr className="border-t border-[#EAE5DA] bg-[#FCFBF7] font-semibold text-[#1C1917]">
                                <td className="px-5 py-3.5">
                                    Total ({rows.length} month
                                    {rows.length === 1 ? "" : "s"})
                                </td>
                                <td className="px-5 py-3.5 tabular-nums text-[#1B5E3A]">
                                    +{formatSpacedINR(totals.income)}
                                </td>
                                <td className="px-5 py-3.5 tabular-nums text-[#C8372D]">
                                    -{formatSpacedINR(totals.expense)}
                                </td>
                                <td
                                    className={`px-5 py-3.5 tabular-nums ${
                                        totals.net < 0
                                            ? "text-[#C8372D]"
                                            : "text-[#1C1917]"
                                    }`}
                                >
                                    {totals.net < 0 ? "-" : "+"}
                                    {formatSpacedINR(totals.net)}
                                </td>
                                <td
                                    className={`px-5 py-3.5 tabular-nums ${
                                        totalSavingsRate < 0
                                            ? "text-[#C8372D]"
                                            : "text-[#9A6B0A]"
                                    }`}
                                >
                                    {totalSavingsRate}%
                                </td>
                                <td className="px-5 py-3.5" />
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </div>
    );
};

export default MonthlyCashFlowTable;
