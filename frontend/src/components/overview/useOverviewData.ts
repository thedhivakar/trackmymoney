import { useMemo } from "react";
import type { Transaction } from "../../types/finance";
import {
    computeCategorySpending,
    computeOverviewStats,
    getRecentTransactions,
    getYearlyCashFlow,
    normalizeOverviewTransactions,
} from "./overviewUtils";

export function useOverviewData(transactions: Transaction[]) {
    return useMemo(() => {
        const normalized = normalizeOverviewTransactions(transactions);

        return {
            stats: computeOverviewStats(normalized),
            yearlyCashFlow: getYearlyCashFlow(normalized),
            categorySpending: computeCategorySpending(normalized),
            recentTransactions: getRecentTransactions(normalized),
        };
    }, [transactions]);
}
