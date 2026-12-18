import React, { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { AuthUser, Transaction } from "../types/finance";
import { AnalyticsOverview } from "../components/reports/AnalyticsOverview";
import { CategoryPieCard } from "../components/reports/CategoryPieCard";
import { IncomeExpenseGraphCard } from "../components/reports/IncomeExpenseGraphCard";
import { MonthlyCashFlowTable } from "../components/reports/MonthlyCashFlowTable";
import { ReportHeader } from "../components/reports/ReportHeader";
import { ReportSkeleton } from "../components/reports/ReportSkeleton";
import { useReportData } from "../components/reports/useReportData";
import { useReportFilters } from "../components/reports/useReportFilters";
import {
    buildReportCsv,
    downloadCsvFile,
    formatSpacedINR,
} from "../components/reports/reportUtils";

export interface ReportPageProps {
    transactions: Transaction[];
    loading?: boolean;
    error?: string | null;
    user?: AuthUser | null;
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
    user,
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
        cashFlowRows,
        categories,
        topExpenses,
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
    const chartTransactions = useMemo(
        () =>
            hasActiveFilter
                ? filteredTransactions
                : (transactions ?? []),
        [hasActiveFilter, filteredTransactions, transactions]
    );

    const reportOwner = user?.name?.trim() || "Financial Report";
    const reportPeriod = periodLabel || "All time";

    return (
        <div className="report-page page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="hidden print:block print:space-y-4">
                <div className="border-b border-[#D6D0C4] pb-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#78716C]">
                        Track My Money
                    </p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1C1917]">
                        {reportOwner}
                    </h1>
                    <p className="mt-2 text-lg font-medium text-[#57534E]">
                        {reportPeriod} spending report
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#E7E2D8] bg-[#FCFBF7] p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
                            Total spent
                        </p>
                        <p className="mt-2 text-2xl font-bold tabular-nums text-[#A3201A]">
                            {formatSpacedINR(stats.expense)}
                        </p>
                        <p className="mt-1 text-xs text-[#78716C]">
                            What you spent in this period
                        </p>
                    </div>
                    <div className="rounded-xl border border-[#E7E2D8] bg-[#FCFBF7] p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
                            Total income
                        </p>
                        <p className="mt-2 text-2xl font-bold tabular-nums text-[#0B4F3A]">
                            {formatSpacedINR(stats.income)}
                        </p>
                        <p className="mt-1 text-xs text-[#78716C]">
                            Money received in this period
                        </p>
                    </div>
                    <div className="rounded-xl border border-[#E7E2D8] bg-white p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
                            Net balance
                        </p>
                        <p className={`mt-2 text-xl font-bold tabular-nums ${stats.net < 0 ? "text-[#A3201A]" : "text-[#1C1917]"}`}>
                            {stats.net < 0 ? "-" : ""}
                            {formatSpacedINR(stats.net)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-[#E7E2D8] bg-white p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#78716C]">
                            Savings rate
                        </p>
                        <p className="mt-2 text-xl font-bold tabular-nums text-[#9A6B0A]">
                            {stats.savingsRate}%
                        </p>
                        <p className="mt-1 text-xs text-[#78716C]">
                            {stats.transactionCount} transactions
                        </p>
                    </div>
                </div>
            </div>

            <div className="print:hidden">
                <ReportHeader
                    availableYears={availableYears}
                    availableMonths={availableMonths}
                    effectiveYear={effectiveYear}
                    effectiveMonth={effectiveMonth}
                    hasActiveFilter={hasActiveFilter}
                    exportDisabled={filteredTransactions.length === 0}
                    onYearChange={handleYearChange}
                    onMonthChange={handleMonthChange}
                    onResetFilters={resetFilters}
                    onExport={handleExport}
                    onPrint={handlePrint}
                />
            </div>

            {showSkeleton ? (
                <ReportSkeleton />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <IncomeExpenseGraphCard
                                transactions={chartTransactions}
                                accountStart={user?.profileDate}
                            />
                        </div>
                        <CategoryPieCard categories={categories} />
                    </div>
                    <MonthlyCashFlowTable
                        loading={loading}
                        rows={cashFlowRows}
                        effectiveYear={effectiveYear}
                    />
                    <AnalyticsOverview transactions={filteredTransactions} />
                </>
            )}
        </div>
    );
};

export default ReportPage;
