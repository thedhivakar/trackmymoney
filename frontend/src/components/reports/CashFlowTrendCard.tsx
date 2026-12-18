import React, { useMemo } from "react";
import { Inbox, TrendingUp } from "lucide-react";
import type { Transaction } from "../../types/finance";
import {
    buildYearlyCashFlowBars,
    getLatestTransactionYear,
} from "./cashFlowChartUtils";
import { formatSpacedINR } from "./reportUtils";

export interface CashFlowTrendCardProps {
    transactions: Transaction[];
    accountStart?: string | Date | null;
}

export const CashFlowTrendCard: React.FC<CashFlowTrendCardProps> = ({
    transactions,
    accountStart,
}) => {
    const visibleRows = useMemo(
        () =>
            buildYearlyCashFlowBars(
                transactions,
                getLatestTransactionYear(transactions),
                accountStart
            ),
        [transactions, accountStart]
    );
    const monthCount = visibleRows.length;

    const maxBar = visibleRows.reduce(
        (max, row) => Math.max(max, row.income, row.expense),
        0
    );

    const netValues = visibleRows.map((row) => row.net);
    const netMin = Math.min(0, ...netValues);
    const netMax = Math.max(0, ...netValues);
    const netSpan = netMax - netMin || 1;

    const points = visibleRows.map((row, index) => ({
        x:
            monthCount <= 1
                ? 50
                : ((index + 0.5) / monthCount) * 100,
        y: ((netMax - row.net) / netSpan) * 100,
    }));

    const totalIncome = visibleRows.reduce((acc, row) => acc + row.income, 0);
    const totalExpense = visibleRows.reduce((acc, row) => acc + row.expense, 0);
    const averageIncome = monthCount > 0 ? totalIncome / monthCount : 0;
    const averageExpense = monthCount > 0 ? totalExpense / monthCount : 0;
    const averageRate =
        totalIncome > 0
            ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100)
            : 0;

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                        <TrendingUp className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-sm font-semibold text-[#1C1917]">
                            Cash Flow Trend
                        </h2>
                        <p className="text-[11px] text-[#78716C]">
                            Income vs expenses · 12 months
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-medium text-[#78716C]">
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#0B4F3A]" />
                        Income
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#A3201A]" />
                        Expense
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#9A6B0A]" />
                        Net
                    </span>
                </div>
            </div>

            {monthCount === 0 ? (
                <div className="mt-6 flex flex-col items-center gap-2 py-10 text-xs text-[#78716C]">
                    <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                    <span>No cash flow data for this period.</span>
                </div>
            ) : (
                <>
                    <div className="relative mt-6">
                        <div className="absolute inset-x-0 top-0 flex h-44 flex-col justify-between">
                            {[0, 1, 2, 3].map((line) => (
                                <div
                                    key={line}
                                    className="border-t border-dashed border-[#EFECE4]"
                                />
                            ))}
                        </div>

                        <div className="relative h-44">
                            <svg
                                className="pointer-events-none absolute inset-0 h-full w-full"
                                viewBox="0 0 100 100"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                            >
                                <polyline
                                    points={points
                                        .map((point) => `${point.x},${point.y}`)
                                        .join(" ")}
                                    fill="none"
                                    stroke="#9A6B0A"
                                    strokeWidth="1.75"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    vectorEffect="non-scaling-stroke"
                                />
                            </svg>

                            <div className="absolute inset-0 flex items-stretch">
                                {visibleRows.map((row) => {
                                    const incomeHeight =
                                        maxBar > 0
                                            ? (row.income / maxBar) * 100
                                            : 0;
                                    const expenseHeight =
                                        maxBar > 0
                                            ? (row.expense / maxBar) * 100
                                            : 0;

                                    return (
                                        <div
                                            key={row.key}
                                            className="flex flex-1 items-end justify-center gap-0.5 px-0.5"
                                        >
                                            <div
                                                title={`Income ${formatSpacedINR(
                                                    row.income
                                                )}`}
                                                className={`w-2.5 rounded-t transition-all sm:w-3 ${
                                                    row.hasData
                                                        ? "bg-[#0B4F3A]/80 hover:bg-[#0B4F3A]"
                                                        : "bg-[#EFECE4]"
                                                }`}
                                                style={{
                                                    height: `${
                                                        row.hasData
                                                            ? Math.max(
                                                                  incomeHeight,
                                                                  2
                                                              )
                                                            : 8
                                                    }%`,
                                                }}
                                            />
                                            <div
                                                title={`Expense ${formatSpacedINR(
                                                    row.expense
                                                )}`}
                                                className={`w-2.5 rounded-t transition-all sm:w-3 ${
                                                    row.hasData
                                                        ? "bg-[#A3201A]/80 hover:bg-[#A3201A]"
                                                        : "bg-[#EFECE4]"
                                                }`}
                                                style={{
                                                    height: `${
                                                        row.hasData
                                                            ? Math.max(
                                                                  expenseHeight,
                                                                  2
                                                              )
                                                            : 8
                                                    }%`,
                                                }}
                                            />
                                        </div>
                                    );
                                })}
                            </div>

                            {points.map((point, index) => (
                                <span
                                    key={visibleRows[index].key}
                                    title={`Net ${formatSpacedINR(
                                        visibleRows[index].net
                                    )}`}
                                    className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                                        visibleRows[index].hasData
                                            ? "bg-[#9A6B0A]"
                                            : "bg-[#D6D0C4]"
                                    }`}
                                    style={{
                                        left: `${point.x}%`,
                                        top: `${point.y}%`,
                                    }}
                                />
                            ))}
                        </div>

                        <div className="mt-2 flex">
                            {visibleRows.map((row) => (
                                <div
                                    key={row.key}
                                    title={row.label}
                                    className={`flex-1 truncate text-center text-[10px] font-medium ${
                                        row.hasData
                                            ? "text-[#78716C]"
                                            : "text-[#D6D0C4]"
                                    }`}
                                >
                                    {row.shortLabel}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3 sm:grid-cols-3">
                        <div>
                            <p className="text-[10.5px] text-[#A8A29E]">
                                Avg monthly income
                            </p>
                            <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#0B4F3A]">
                                {formatSpacedINR(averageIncome)}
                            </p>
                        </div>
                        <div className="border-t border-[#EFECE4] pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                            <p className="text-[10.5px] text-[#A8A29E]">
                                Avg monthly spend
                            </p>
                            <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#A3201A]">
                                {formatSpacedINR(averageExpense)}
                            </p>
                        </div>
                        <div className="border-t border-[#EFECE4] pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                            <p className="text-[10.5px] text-[#A8A29E]">
                                Avg savings rate
                            </p>
                            <p
                                className={`mt-0.5 text-xs font-semibold tabular-nums ${
                                    averageRate < 0
                                        ? "text-[#A3201A]"
                                        : "text-[#9A6B0A]"
                                }`}
                            >
                                {averageRate}%
                            </p>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
};

export default CashFlowTrendCard;
