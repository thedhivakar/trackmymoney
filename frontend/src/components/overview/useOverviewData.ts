import { useMemo } from "react";
import type { Transaction } from "../../types/finance";
import {
    computeCategorySpending,
    computeOverviewStats,
    getMonthlyCashFlow,
    getRecentTransactions,
    normalizeOverviewTransactions,
} from "./overviewUtils";

export function useOverviewData(transactions: Transaction[]) {
    return useMemo(() => {
        const normalized = normalizeOverviewTransactions(transactions);

        return {
            stats: computeOverviewStats(normalized),
            monthlyCashFlow: getMonthlyCashFlow(normalized),
            categorySpending: computeCategorySpending(normalized),
            recentTransactions: getRecentTransactions(normalized),
        };
    }, [transactions]);
}
