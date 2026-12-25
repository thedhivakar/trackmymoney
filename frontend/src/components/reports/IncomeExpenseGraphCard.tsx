import React, { useMemo } from "react";
import { Inbox } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
    buildYearlyCashFlowBars,
    getLatestTransactionYear,
} from "./cashFlowChartUtils";
import { formatINR } from "./reportUtils";
import type { Transaction } from "../../types/finance";

const formatAmount = (amount: number): string => formatINR(Math.abs(amount));

export interface IncomeExpenseGraphCardProps {
    transactions: Transaction[];
    accountStart?: string | Date | null;
}

export const IncomeExpenseGraphCard: React.FC<IncomeExpenseGraphCardProps> = ({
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

    const peak = visibleRows.reduce(
        (max, row) => Math.max(max, row.income, row.expense),
        0
    );

    const points = useMemo(() => {
        return visibleRows.map((row, index) => {
            const x = ((index + 0.5) / monthCount) * 100;
            const toY = (value: number) =>
                peak > 0 ? ((peak - value) / peak) * 100 : 100;

            return {
                row,
                income: { x, y: toY(row.income) },
                expense: { x, y: toY(row.expense) },
            };
        });
    }, [visibleRows, monthCount, peak]);

    const incomeLine = points
        .map((point) => `${point.income.x},${point.income.y}`)
        .join(" ");
    const expenseLine = points
        .map((point) => `${point.expense.x},${point.expense.y}`)
        .join(" ");
    const incomeArea = `0,100 ${incomeLine} 100,100`;
    const expenseArea = `0,100 ${expenseLine} 100,100`;

    const totalIncome = visibleRows.reduce((sum, row) => sum + row.income, 0);
    const totalExpense = visibleRows.reduce((sum, row) => sum + row.expense, 0);

    return (
        <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex shrink-0 flex-wrap items-start justify-between gap-3">
                <div>
                    <div>
                        <h2 className="text-sm font-semibold text-[#1C1917]">
                            Income vs Expense
                        </h2>
                        <p className="text-[11px] text-[#78716C]">
                            Monthly movement · 12 months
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
                </div>
            </div>

            {monthCount === 0 ? (
                <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-2 py-10 text-xs text-[#78716C]">
                    <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                    <span>No monthly data to graph for this period.</span>
                </div>
            ) : (
                <>
                    <div className="mt-4 flex min-h-0 flex-1 flex-col">
                        <div className="relative min-h-56 flex-1 sm:min-h-72">
                            <div className="absolute inset-x-0 top-0 flex h-full flex-col justify-between">
                                {[0, 1, 2, 3, 4].map((line) => (
                                    <div
                                        key={line}
                                        className="border-t border-dashed border-[#EFECE4]"
                                    />
                                ))}
                            </div>

                            <div className="relative h-full">
                                <svg
                                    className="absolute inset-0 h-full w-full"
                                    viewBox="0 0 100 100"
                                    preserveAspectRatio="none"
                                    aria-hidden="true"
                                >
                                    <defs>
                                        <linearGradient
                                            id="income-area-fill"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="0%"
                                                stopColor="#0B4F3A"
                                                stopOpacity="0.16"
                                            />
                                            <stop
                                                offset="100%"
                                                stopColor="#0B4F3A"
                                                stopOpacity="0"
                                            />
                                        </linearGradient>
                                        <linearGradient
                                            id="expense-area-fill"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="0%"
                                                stopColor="#A3201A"
                                                stopOpacity="0.14"
                                            />
                                            <stop
                                                offset="100%"
                                                stopColor="#A3201A"
                                                stopOpacity="0"
                                            />
                                        </linearGradient>
                                    </defs>

                                    <polygon
                                        points={incomeArea}
                                        fill="url(#income-area-fill)"
                                    />
                                    <polygon
                                        points={expenseArea}
                                        fill="url(#expense-area-fill)"
                                    />
                                    <polyline
                                        points={incomeLine}
                                        fill="none"
                                        stroke="#0B4F3A"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                    <polyline
                                        points={expenseLine}
                                        fill="none"
                                        stroke="#A3201A"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                </svg>

                                {points.map((point) => (
                                    <React.Fragment key={point.row.key}>
                                        <span
                                            title={`Income ${formatAmount(point.row.income)}`}
                                            className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                                                point.row.hasData
                                                    ? "bg-[#0B4F3A]"
                                                    : "bg-[#D6D0C4]"
                                            }`}
                                            style={{
                                                left: `${point.income.x}%`,
                                                top: `${point.income.y}%`,
                                            }}
                                        />
                                        <span
                                            title={`Expense ${formatAmount(point.row.expense)}`}
                                            className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                                                point.row.hasData
                                                    ? "bg-[#A3201A]"
                                                    : "bg-[#D6D0C4]"
                                            }`}
                                            style={{
                                                left: `${point.expense.x}%`,
                                                top: `${point.expense.y}%`,
                                            }}
                                        />
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>

                        <div className="mt-2 flex shrink-0">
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

                    <div className="mt-3 grid shrink-0 grid-cols-2 gap-2 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-2.5">
                        <div>
                            <p className="text-[10.5px] text-[#A8A29E]">
                                Total income
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#0B4F3A]">
                                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                                {formatAmount(totalIncome)}
                            </p>
                        </div>
                        <div className="border-l border-[#EFECE4] pl-3">
                            <p className="text-[10.5px] text-[#A8A29E]">
                                Total expense
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#A3201A]">
                                <TrendingDown className="h-3.5 w-3.5 shrink-0" />
                                {formatAmount(totalExpense)}
                            </p>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
};

export default IncomeExpenseGraphCard;
