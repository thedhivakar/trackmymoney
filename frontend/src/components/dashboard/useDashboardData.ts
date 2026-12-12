import { useMemo, useState } from "react";
import type { Transaction } from "../../types/finance";
import {
    getCurrentMonthLabel,
    parseDateToLocalDate,
} from "../transactions/transactionUtils";
import {
    buildCashFlowRows,
    buildMonthlySummary,
    computeCategoryBreakdown,
    computeReportStats,
    computeStatDeltas,
    getTopExpenses,
    normalizeMonthLabel,
    parseMonthTimestamp,
    shiftMonthLabel,
    type ReportStats,
} from "../reports/reportUtils";

export interface DashboardRhythm {
    activeDays: number;
    averageDailySpend: number;
    busiestDayLabel: string | null;
    busiestDayAmount: number;
    averageExpense: number;
}

const pad2 = (value: number): string => String(value).padStart(2, "0");

const toDayKey = (date: Date): string =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const formatDayShort = (date: Date): string =>
    new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
    }).format(date);

const computeRhythm = (
    transactions: Transaction[],
    stats: ReportStats
): DashboardRhythm => {
    const expenseDays = new Map<string, { date: Date; total: number }>();
    let expenseTotal = 0;

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;

        const isIncome = tx.amount > 0 || tx.type === "income";
        if (isIncome) continue;

        const date = parseDateToLocalDate(tx.date);
        if (!date) continue;

        const key = toDayKey(date);
        const existing = expenseDays.get(key);
        const value = Math.abs(tx.amount);
        expenseTotal += value;

        if (existing) {
            existing.total += value;
        } else {
            expenseDays.set(key, { date, total: value });
        }
    }

    let busiest: { date: Date; total: number } | null = null;
    for (const entry of expenseDays.values()) {
        if (!busiest || entry.total > busiest.total) {
            busiest = entry;
        }
    }

    return {
        activeDays: expenseDays.size,
        averageDailySpend:
            expenseDays.size > 0 ? expenseTotal / expenseDays.size : 0,
        busiestDayLabel: busiest ? formatDayShort(busiest.date) : null,
        busiestDayAmount: busiest ? busiest.total : 0,
        averageExpense: stats.averageExpense,
    };
};

export function useDashboardData(transactions: Transaction[]) {
    const availableMonths = useMemo(() => {
        const months = new Set<string>();

        for (const tx of transactions) {
            const label = normalizeMonthLabel(tx);
            if (label !== "Unknown") {
                months.add(label);
            }
        }

        return Array.from(months).sort(
            (a, b) => parseMonthTimestamp(b) - parseMonthTimestamp(a)
        );
    }, [transactions]);

    const [selectedMonth, setSelectedMonth] = useState("");

    const effectiveMonth =
        selectedMonth && availableMonths.includes(selectedMonth)
            ? selectedMonth
            : availableMonths[0] ?? getCurrentMonthLabel();

    const monthIndex = availableMonths.indexOf(effectiveMonth);
    const canGoNewer = monthIndex > 0;
    const canGoOlder =
        monthIndex >= 0 && monthIndex < availableMonths.length - 1;

    const goToNewer = () => {
        const next = availableMonths[monthIndex - 1];
        if (next) setSelectedMonth(next);
    };

    const goToOlder = () => {
        const next = availableMonths[monthIndex + 1];
        if (next) setSelectedMonth(next);
    };

    const data = useMemo(() => {
        const filtered = transactions.filter(
            (tx) => normalizeMonthLabel(tx) === effectiveMonth
        );

        const previousLabel = shiftMonthLabel(effectiveMonth, -1) ?? "";
        const previousTransactions = previousLabel
            ? transactions.filter(
                  (tx) => normalizeMonthLabel(tx) === previousLabel
              )
            : [];

        const stats = computeReportStats(filtered);
        const previousStats =
            previousTransactions.length > 0
                ? computeReportStats(previousTransactions)
                : null;
        const deltas = previousStats
            ? computeStatDeltas(stats, previousStats)
            : null;

        return {
            filteredTransactions: filtered,
            previousLabel,
            stats,
            deltas,
            categories: computeCategoryBreakdown(
                filtered,
                previousTransactions
            ),
            topExpenses: getTopExpenses(filtered, 5),
            cashFlowRows: buildCashFlowRows(
                buildMonthlySummary(transactions)
            ),
            rhythm: computeRhythm(filtered, stats),
        };
    }, [transactions, effectiveMonth]);

    return {
        availableMonths,
        effectiveMonth,
        setSelectedMonth,
        canGoNewer,
        canGoOlder,
        goToNewer,
        goToOlder,
        ...data,
    };
}
