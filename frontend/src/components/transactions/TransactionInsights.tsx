import React, { useMemo } from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    Calculator,
    CalendarClock,
    PieChart,
    TrendingDown,
} from "lucide-react";
import type { Transaction, TransactionCategory } from "../../types/finance";
import {
    CATEGORY_META,
    formatSpacedINR,
    parseDateToLocalDate,
} from "./transactionUtils";

export interface TransactionInsightsProps {
    transactions: Transaction[];
}

interface InsightCardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor?: string;
    trend?: number | null;
}

const InsightCard: React.FC<InsightCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor = "text-[#1C1917]",
    trend,
}) => (
    <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-medium text-[#78716C]">
                {label}
            </span>
            <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconBox}`}
            >
                {icon}
            </span>
        </div>
        <p className={`mt-2 text-lg font-bold tabular-nums ${valueColor}`}>
            {value}
        </p>
        <div className="mt-0.5 flex items-center gap-1">
            {typeof trend === "number" && (
                <span
                    className={`inline-flex items-center gap-0.5 text-[10.5px] font-semibold ${
                        trend <= 0 ? "text-[#0B4F3A]" : "text-[#A3201A]"
                    }`}
                >
                    {trend <= 0 ? (
                        <ArrowDownRight className="h-3 w-3" />
                    ) : (
                        <ArrowUpRight className="h-3 w-3" />
                    )}
                    {Math.abs(trend)}%
                </span>
            )}
            <span className="truncate text-[10.5px] text-[#A8A29E]">
                {hint}
            </span>
        </div>
    </div>
);

export const TransactionInsights: React.FC<TransactionInsightsProps> = ({
    transactions,
}) => {
    const insights = useMemo(() => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfNextMonth = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );
        const startOfPrevMonth = new Date(
            now.getFullYear(),
            now.getMonth() - 1,
            1
        );

        let currentMonthExpense = 0;
        let previousMonthExpense = 0;
        let currentMonthIncome = 0;
        let previousMonthIncome = 0;
        let expenseTotal = 0;
        let expenseCount = 0;
        let largestExpense = 0;
        let largestTitle = "";
        let largestCategory = "";

        const categoryTotals = new Map<TransactionCategory, number>();

        for (const tx of transactions) {
            const date = parseDateToLocalDate(tx.date);

            if (tx.type === "income") {
                const absIncome = Math.abs(tx.amount);
                if (date) {
                    if (date >= startOfMonth && date < startOfNextMonth) {
                        currentMonthIncome += absIncome;
                    } else if (
                        date >= startOfPrevMonth &&
                        date < startOfMonth
                    ) {
                        previousMonthIncome += absIncome;
                    }
                }
                continue;
            }

            if (tx.amount >= 0) continue;

            const abs = Math.abs(tx.amount);

            expenseTotal += abs;
            expenseCount += 1;

            if (abs > largestExpense) {
                largestExpense = abs;
                largestTitle = tx.title;
                largestCategory = tx.category;
            }

            categoryTotals.set(
                tx.category,
                (categoryTotals.get(tx.category) ?? 0) + abs
            );

            if (date) {
                if (date >= startOfMonth && date < startOfNextMonth) {
                    currentMonthExpense += abs;
                } else if (date >= startOfPrevMonth && date < startOfMonth) {
                    previousMonthExpense += abs;
                }
            }
        }

        const monthTrend =
            previousMonthExpense > 0
                ? Math.round(
                      ((currentMonthExpense - previousMonthExpense) /
                          previousMonthExpense) *
                          100
                  )
                : null;

        const currentNet = currentMonthIncome - currentMonthExpense;
        const previousNet = previousMonthIncome - previousMonthExpense;
        const netTrend =
            previousNet !== 0
                ? Math.round(((currentNet - previousNet) / Math.abs(previousNet)) * 100)
                : null;

        const topCategoryEntry = Array.from(categoryTotals.entries()).sort(
            (a, b) => b[1] - a[1]
        )[0];

        return {
            currentMonthExpense,
            currentMonthIncome,
            currentNet,
            monthTrend,
            netTrend,
            averageExpense: expenseCount > 0 ? expenseTotal / expenseCount : 0,
            expenseCount,
            largestExpense,
            largestTitle,
            largestCategory,
            topCategory: topCategoryEntry?.[0] ?? null,
            topCategoryAmount: topCategoryEntry?.[1] ?? 0,
        };
    }, [transactions]);

    const topCategoryMeta = insights.topCategory
        ? CATEGORY_META[insights.topCategory]
        : null;
    const TopCategoryIcon = topCategoryMeta?.icon ?? PieChart;

    return (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <InsightCard
                label="This Month (Net)"
                value={formatSpacedINR(insights.currentNet)}
                hint={`In ${formatSpacedINR(insights.currentMonthIncome)} · Out ${formatSpacedINR(insights.currentMonthExpense)}`}
                trend={insights.netTrend}
                icon={<CalendarClock className="h-4 w-4" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
            />
            <InsightCard
                label="Average Expense"
                value={formatSpacedINR(insights.averageExpense)}
                hint={`Across ${insights.expenseCount} expense${
                    insights.expenseCount === 1 ? "" : "s"
                }`}
                icon={<Calculator className="h-4 w-4" />}
                iconBox="bg-[#EFECE4] text-[#736E5E]"
            />
            <InsightCard
                label="Largest Expense"
                value={formatSpacedINR(insights.largestExpense)}
                hint={
                    insights.largestTitle
                        ? `${insights.largestTitle} · ${insights.largestCategory}`
                        : "No expenses yet"
                }
                icon={<TrendingDown className="h-4 w-4" />}
                iconBox="bg-[#FBEAE8] text-[#A3201A]"
                valueColor="text-[#A3201A]"
            />
            <InsightCard
                label="Top Category"
                value={insights.topCategory ?? "—"}
                hint={
                    insights.topCategory
                        ? `${formatSpacedINR(insights.topCategoryAmount)} spent`
                        : "No category data"
                }
                icon={<TopCategoryIcon className="h-4 w-4" />}
                iconBox="bg-[#E4F1EA] text-[#0B4F3A]"
                valueColor="text-[#0B4F3A]"
            />
        </div>
    );
};

export default TransactionInsights;
