import React, { useCallback, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import type { AuthUser, Transaction } from "../types/finance";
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
    const location = useLocation();
    const navigate = useNavigate();
    const {
        availableYears,
        effectiveYear,
        monthlySummary,
        filteredTransactions,
        comparisonTransactions,
        comparisonLabel,
        periodLabel,
        hasActiveFilter,
        handleYearChange,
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

    useEffect(() => {
        if (location.state?.downloadReportPdf !== true) return;
        const timer = window.setTimeout(() => {
            window.print();
            navigate(location.pathname, { replace: true, state: null });
        }, 350);
        return () => window.clearTimeout(timer);
    }, [location.key, location.pathname, location.state, navigate]);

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

    const showSkeleton = loading && (transactions?.length ?? 0) === 0;
    const chartTransactions = useMemo(
        () =>
            hasActiveFilter
                ? filteredTransactions
                : (transactions ?? []),
        [hasActiveFilter, filteredTransactions, transactions]
    );

    const savingsPlanRows = useMemo(() => {
        const rows: { did: string; willDo: string }[] = [];
        const topCategory = categories[0];
        const largest = topExpenses[0];
        const targetSavings = Math.round(Math.abs(stats.income) * 0.2);

        rows.push({
            did: `You earned ${formatSpacedINR(stats.income)} and spent ${formatSpacedINR(stats.expense)} across ${stats.transactionCount} transactions.`,
            willDo:
                targetSavings > 0
                    ? `Aim to save at least ${formatSpacedINR(targetSavings)} (20% of income) by moving it to savings at the start of each month.`
                    : "Set a monthly savings target and fund it before discretionary spending.",
        });

        if (topCategory) {
            rows.push({
                did: `${topCategory.category} led your spending at ${formatSpacedINR(topCategory.amount)} (${topCategory.percent}% of total spend).`,
                willDo: `Set a monthly cap for ${topCategory.category} and review recurring charges in this category.`,
            });
        }

        rows.push({
            did: stats.savingsRate >= 20
                ? `You saved ${formatSpacedINR(Math.max(0, stats.net))} — a healthy ${stats.savingsRate}% savings rate.`
                : `Your savings rate was ${stats.savingsRate}%, leaving ${formatSpacedINR(Math.max(0, stats.net))} saved.`,
            willDo: stats.savingsRate >= 20
                ? "Keep this momentum and direct extra surplus into an emergency fund or a goal."
                : "Trim discretionary spending by 10% and automate a fixed monthly savings transfer.",
        });

        if (largest) {
            rows.push({
                did: `Your largest single expense was ${largest.title} at ${formatSpacedINR(largest.amount)}.`,
                willDo: "Plan big purchases in advance and compare options before committing.",
            });
        }

        return rows;
    }, [stats, categories, topExpenses]);

    const reportOwner = user?.name?.trim() || "Financial Report";
    const reportPeriod = periodLabel || "All time";
    const selectedYearNumber = Number(
        effectiveYear !== "all"
            ? effectiveYear
            : (availableYears[0] ?? new Date().getFullYear())
    );
    const maxSelectableYear = Math.max(
        new Date().getFullYear() + 1,
        ...availableYears.map(Number)
    );
    const canSelectPrev = selectedYearNumber - 1 >= 2000;
    const canSelectNext = selectedYearNumber + 1 <= maxSelectableYear;

    return (
        <div className="report-page page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="hidden print:block print:space-y-5">
                <div className="border-b border-[#D6D0C4] pb-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#78716C]">
                        Track My Money · {reportPeriod}
                    </p>
                    <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#1C1917] sm:text-5xl">
                        Hello {reportOwner}
                    </h1>
                    <p className="mt-2 text-sm text-[#57534E]">
                        Here is a summary of your money, what you did, and how you can improve your savings.
                    </p>
                </div>

                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9A6B0A]">
                        Summary
                    </h2>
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
                </section>

                <section>
                    <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#9A6B0A]">
                        Improve your savings
                    </h2>
                    <table className="w-full border-collapse text-left text-xs">
                        <thead>
                            <tr className="border-b border-[#D6D0C4] bg-[#F7F4EC]">
                                <th className="w-1/2 px-3 py-2 font-bold text-[#1C1917]">
                                    What You Did
                                </th>
                                <th className="w-1/2 px-3 py-2 font-bold text-[#1C1917]">
                                    What You Will Do
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {savingsPlanRows.map((row, index) => (
                                <tr
                                    key={index}
                                    className="border-b border-[#EAE5DA] align-top"
                                >
                                    <td className="px-3 py-2 leading-relaxed text-[#57534E]">
                                        {row.did}
                                    </td>
                                    <td className="px-3 py-2 leading-relaxed text-[#0B4F3A]">
                                        {row.willDo}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </div>

            <div className="print:hidden">
                <ReportHeader
                    exportDisabled={filteredTransactions.length === 0}
                    onExportCsv={handleExport}
                />
            </div>

            {showSkeleton ? (
                <ReportSkeleton />
            ) : (
                <>
                    <div className="space-y-4">
                        <div className="flex items-center justify-end">
                            <div className="inline-flex items-center gap-1 rounded-xl border border-[#EAE5DA] bg-white px-1.5 py-1 shadow-2xs">
                                <button
                                    type="button"
                                    aria-label="Previous year"
                                    onClick={() => handleYearChange(String(selectedYearNumber - 1))}
                                    disabled={!canSelectPrev}
                                    className="grid h-7 w-7 place-items-center rounded-lg text-[#57534E] transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                {[selectedYearNumber - 1, selectedYearNumber, selectedYearNumber + 1].map((year) => {
                                    const value = String(year);
                                    const isActive = effectiveYear === value || (effectiveYear === "all" && value === String(selectedYearNumber));
                                    const isAvailable = availableYears.includes(value);
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => handleYearChange(value)}
                                            disabled={!isAvailable && !isActive}
                                            title={isAvailable ? undefined : `No transactions in ${value}`}
                                            className={`min-w-14 rounded-lg px-2 py-1 text-xs tabular-nums transition ${
                                                isActive
                                                    ? "bg-[#FDF3D7] font-bold text-[#1C1917]"
                                                    : "font-medium text-[#78716C] hover:bg-[#FAF7F0]"
                                            } disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent`}
                                        >
                                            {value}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    aria-label="Next year"
                                    onClick={() => handleYearChange(String(selectedYearNumber + 1))}
                                    disabled={!canSelectNext}
                                    className="grid h-7 w-7 place-items-center rounded-lg text-[#57534E] transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <MonthlyCashFlowTable
                            loading={loading}
                            rows={cashFlowRows}
                            effectiveYear={effectiveYear}
                        />
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <IncomeExpenseGraphCard
                                transactions={chartTransactions}
                                accountStart={user?.profileDate}
                            />
                            <CategoryPieCard categories={categories} />
                        </div>
                    </div>
                </>
            )}

            <div className="hidden print:mt-8 print:block">
                <p className="text-sm font-semibold text-[#1C1917]">
                    Thanks for choosing this website.
                </p>
                <div className="mt-8 flex flex-col items-end text-right">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                        Admin
                    </p>
                    <p className="mt-2 font-serif text-3xl italic text-[#1C1917]">
                        Dhivakar
                    </p>
                    <p className="mt-1 border-t border-[#D6D0C4] pt-1 text-[10px] text-[#78716C]">
                        Track My Money
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ReportPage;
