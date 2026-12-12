import React, { useCallback, useEffect } from "react";
import { toast } from "sonner";
import type { Transaction } from "../types/finance";
import { CashFlowTrendCard } from "../components/reports/CashFlowTrendCard";
import { CategoryBreakdownCard } from "../components/reports/CategoryBreakdownCard";
import { MonthlyCashFlowTable } from "../components/reports/MonthlyCashFlowTable";
import { ReportHeader } from "../components/reports/ReportHeader";
import { ReportInsightsCard } from "../components/reports/ReportInsightsCard";
import { ReportSkeleton } from "../components/reports/ReportSkeleton";
import { ReportStatCards } from "../components/reports/ReportStatCards";
import { TopExpensesCard } from "../components/reports/TopExpensesCard";
import { useReportData } from "../components/reports/useReportData";
import { useReportFilters } from "../components/reports/useReportFilters";
import {
    buildReportCsv,
    downloadCsvFile,
} from "../components/reports/reportUtils";

export interface ReportPageProps {
    transactions: Transaction[];
    loading?: boolean;
    error?: string | null;
}

const slugify = (value: string): string =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "all";

export const ReportPage: React.FC<ReportPageProps> = ({
    transactions,
    loading = false,
    error = null,
}) => {
    const {
        availableYears,
        availableMonths,
        effectiveYear,
        effectiveMonth,
        monthlySummary,
        filteredTransactions,
        comparisonTransactions,
        comparisonLabel,
        periodLabel,
        hasActiveFilter,
        handleYearChange,
        handleMonthChange,
        resetFilters,
    } = useReportFilters(transactions ?? []);

    const {
        stats,
        deltas,
        cashFlowRows,
        categories,
        topExpenses,
        insights,
    } = useReportData({
        monthlySummary,
        filteredTransactions,
        comparisonTransactions,
        comparisonLabel,
    });

    useEffect(() => {
        if (!error) return;
        toast.error("Could not load report data", {
            id: "reports-load-error",
            description: error,
        });
    }, [error]);

    const handleExport = useCallback(() => {
        if (filteredTransactions.length === 0) {
            toast.info("Nothing to export", {
                description:
                    "Adjust your filters to include some transactions.",
            });
            return;
        }

        const csv = buildReportCsv({
            periodLabel,
            stats,
            cashFlowRows,
            categories,
            topExpenses,
        });
        const stamp = new Date().toISOString().slice(0, 10);
        downloadCsvFile(
            csv,
            `financial-report-${slugify(periodLabel)}-${stamp}.csv`
        );

        toast.success("Report exported", {
            description: "Your CSV download should start shortly.",
        });
    }, [
        filteredTransactions.length,
        periodLabel,
        stats,
        cashFlowRows,
        categories,
        topExpenses,
    ]);

    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    const showSkeleton = loading && (transactions?.length ?? 0) === 0;

    return (
        <div className="report-page font-inter space-y-5 p-6 text-stone-900 sm:p-8">
            <ReportHeader
                availableYears={availableYears}
                availableMonths={availableMonths}
                effectiveYear={effectiveYear}
                effectiveMonth={effectiveMonth}
                periodLabel={periodLabel}
                hasActiveFilter={hasActiveFilter}
                exportDisabled={filteredTransactions.length === 0}
                onYearChange={handleYearChange}
                onMonthChange={handleMonthChange}
                onResetFilters={resetFilters}
                onExport={handleExport}
                onPrint={handlePrint}
            />

            {showSkeleton ? (
                <ReportSkeleton />
            ) : (
                <>
                    <ReportStatCards
                        stats={stats}
                        deltas={deltas}
                        comparisonLabel={comparisonLabel}
                    />

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                        <div className="xl:col-span-2">
                            <CashFlowTrendCard rows={cashFlowRows} />
                        </div>
                        <ReportInsightsCard insights={insights} />
                    </div>

                    <MonthlyCashFlowTable
                        loading={loading}
                        rows={cashFlowRows}
                        effectiveYear={effectiveYear}
                    />

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <CategoryBreakdownCard
                            rows={categories}
                            comparisonLabel={comparisonLabel}
                        />
                        <TopExpensesCard items={topExpenses} />
                    </div>
                </>
            )}
        </div>
    );
};

export default ReportPage;
