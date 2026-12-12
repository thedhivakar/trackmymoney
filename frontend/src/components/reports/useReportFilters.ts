import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import type { Transaction } from "../../types/finance";
import {
    buildMonthlySummary,
    extractYear,
    getPeriodLabel,
    normalizeMonthLabel,
    parseMonthTimestamp,
    shiftMonthLabel,
} from "./reportUtils";

export function useReportFilters(transactions: Transaction[]) {
    const [selectedYear, setSelectedYear] = useState<string>("all");
    const [selectedMonth, setSelectedMonth] = useState<string>("all");

    const availableYears = useMemo(() => {
        const years = new Set<string>();
        for (const tx of transactions) {
            const year = extractYear(tx);
            if (year !== "Unknown") {
                years.add(year);
            }
        }
        return Array.from(years).sort((a, b) => Number(b) - Number(a));
    }, [transactions]);

    const effectiveYear =
        selectedYear !== "all" && !availableYears.includes(selectedYear)
            ? "all"
            : selectedYear;

    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        for (const tx of transactions) {
            const year = extractYear(tx);
            if (effectiveYear !== "all" && year !== effectiveYear) continue;

            const monthLabel = normalizeMonthLabel(tx);
            if (monthLabel !== "Unknown") {
                months.add(monthLabel);
            }
        }
        return Array.from(months).sort(
            (a, b) => parseMonthTimestamp(b) - parseMonthTimestamp(a)
        );
    }, [transactions, effectiveYear]);

    const effectiveMonth =
        selectedMonth !== "all" && !availableMonths.includes(selectedMonth)
            ? "all"
            : selectedMonth;

    const filteredTransactions = useMemo(() => {
        return transactions.filter((tx) => {
            const year = extractYear(tx);
            if (effectiveYear !== "all" && year !== effectiveYear) return false;

            const monthLabel = normalizeMonthLabel(tx);
            if (effectiveMonth !== "all" && monthLabel !== effectiveMonth) {
                return false;
            }

            return true;
        });
    }, [transactions, effectiveYear, effectiveMonth]);

    const monthlySummary = useMemo(
        () => buildMonthlySummary(filteredTransactions),
        [filteredTransactions]
    );

    const comparison = useMemo(() => {
        if (effectiveMonth !== "all") {
            const previousMonth = shiftMonthLabel(effectiveMonth, -1);
            if (!previousMonth) {
                return { transactions: [] as Transaction[], label: "" };
            }

            return {
                transactions: transactions.filter(
                    (tx) => normalizeMonthLabel(tx) === previousMonth
                ),
                label: previousMonth,
            };
        }

        if (effectiveYear !== "all") {
            const previousYear = String(Number(effectiveYear) - 1);

            return {
                transactions: transactions.filter(
                    (tx) => extractYear(tx) === previousYear
                ),
                label: previousYear,
            };
        }

        return { transactions: [] as Transaction[], label: "" };
    }, [transactions, effectiveMonth, effectiveYear]);

    const periodLabel = useMemo(
        () => getPeriodLabel(effectiveYear, effectiveMonth),
        [effectiveYear, effectiveMonth]
    );

    const hasActiveFilter =
        effectiveYear !== "all" || effectiveMonth !== "all";

    const handleYearChange = useCallback((year: string) => {
        setSelectedYear(year);
        setSelectedMonth("all");
    }, []);

    const handleMonthChange = useCallback((month: string) => {
        setSelectedMonth(month);
    }, []);

    const resetFilters = useCallback(() => {
        setSelectedYear("all");
        setSelectedMonth("all");
        toast.info("Filters reset", {
            description: "Showing all available months.",
        });
    }, []);

    return {
        availableYears,
        availableMonths,
        effectiveYear,
        effectiveMonth,
        monthlySummary,
        filteredTransactions,
        comparisonTransactions: comparison.transactions,
        comparisonLabel: comparison.label,
        periodLabel,
        hasActiveFilter,
        handleYearChange,
        handleMonthChange,
        resetFilters,
    };
}
