import React from "react";
import { Inbox, TrendingUp } from "lucide-react";
import { formatSpacedINR } from "../transactions/transactionUtils";
import type { MonthlySummaryRow } from "../reports/reportUtils";
import { formatShortMonthLabel } from "./overviewUtils";

export interface OverviewCashFlowProps {
    rows: MonthlySummaryRow[];
}

export const OverviewCashFlow: React.FC<OverviewCashFlowProps> = ({ rows }) => {
    const maxValue = rows.reduce(
        (max, row) => Math.max(max, row.income, row.expense),
        0
    );
    const showSign = (value: number) => (value < 0 ? "-" : "+");

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                        <TrendingUp className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-sm font-semibold text-[#1C1917]">
                            Cash Flow
                        </h2>
                        <p className="text-[11px] text-[#78716C]">
                            Income vs expenses, last 6 months
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-medium text-[#78716C]">
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#1B5E3A]" />
                        Income
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#C8372D]" />
                        Expense
                    </span>
                </div>
            </div>

            {rows.length === 0 ? (
                <div className="mt-6 flex flex-col items-center gap-2 py-10 text-xs text-[#78716C]">
                    <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                    <span>No cash flow data yet.</span>
                </div>
            ) : (
                <div className="mt-6 flex h-44 items-end gap-3 sm:gap-5">
                    {rows.map((row) => {
                        const incomeHeight =
                            maxValue > 0 ? (row.income / maxValue) * 100 : 0;
                        const expenseHeight =
                            maxValue > 0 ? (row.expense / maxValue) * 100 : 0;

                        return (
                            <div
                                key={row.month}
                                className="flex flex-1 flex-col items-center gap-2"
                            >
                                <div className="flex h-32 w-full items-end justify-center gap-1.5">
                                    <div
                                        title={`Income ${formatSpacedINR(row.income)}`}
                                        className="w-1/2 max-w-6 rounded-t-md bg-[#1B5E3A]/85 transition-all"
                                        style={{
                                            height: `${Math.max(incomeHeight, 2)}%`,
                                        }}
                                    />
                                    <div
                                        title={`Expense ${formatSpacedINR(row.expense)}`}
                                        className="w-1/2 max-w-6 rounded-t-md bg-[#C8372D]/85 transition-all"
                                        style={{
                                            height: `${Math.max(expenseHeight, 2)}%`,
                                        }}
                                    />
                                </div>
                                <span className="text-[10.5px] font-medium text-[#78716C]">
                                    {formatShortMonthLabel(row.month)}
                                </span>
                                <span
                                    className={`text-[10px] tabular-nums ${
                                        row.net < 0
                                            ? "text-[#C8372D]"
                                            : "text-[#1B5E3A]"
                                    }`}
                                >
                                    {showSign(row.net)}
                                    {formatSpacedINR(row.net)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default OverviewCashFlow;
