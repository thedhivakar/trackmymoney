import { useMemo } from "react";
import type { Transaction } from "../../types/finance";
import {
    buildCashFlowRows,
    buildReportInsights,
    computeCategoryBreakdown,
    computeReportStats,
    computeStatDeltas,
    getTopExpenses,
    type MonthlySummaryRow,
} from "./reportUtils";

export interface ReportDataInput {
    monthlySummary: MonthlySummaryRow[];
    filteredTransactions: Transaction[];
    comparisonTransactions: Transaction[];
    comparisonLabel: string;
}

export function useReportData({
    monthlySummary,
    filteredTransactions,
    comparisonTransactions,
    comparisonLabel,
}: ReportDataInput) {
    return useMemo(() => {
        const stats = computeReportStats(filteredTransactions);
        const previousStats =
            comparisonTransactions.length > 0
                ? computeReportStats(comparisonTransactions)
                : null;
        const deltas =
            previousStats && previousStats.transactionCount > 0
                ? computeStatDeltas(stats, previousStats)
                : null;
        const cashFlowRows = buildCashFlowRows(monthlySummary);
        const categories = computeCategoryBreakdown(
            filteredTransactions,
            comparisonTransactions
        );
        const topExpenses = getTopExpenses(filteredTransactions, 5);
        const insights = buildReportInsights({
            stats,
            deltas,
            previousLabel: comparisonLabel,
            categories,
            topExpenses,
            cashFlowRows,
        });

        return {
            stats,
            previousStats,
            deltas,
            cashFlowRows,
            categories,
            topExpenses,
            insights,
        };
    }, [
        monthlySummary,
        filteredTransactions,
        comparisonTransactions,
        comparisonLabel,
    ]);
}
