import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { AuthUser, Transaction } from "../types/finance";
import { CategoryPieCard } from "../components/reports/CategoryPieCard";
import { IncomeExpenseGraphCard } from "../components/reports/IncomeExpenseGraphCard";
import { DashboardHero } from "../components/dashboard/DashboardHero";
import { MonthlyRhythmCard } from "../components/dashboard/MonthlyRhythmCard";
import { TopExpensesCard } from "../components/dashboard/TopExpensesCard";
import { useDashboardData } from "../components/dashboard/useDashboardData";
import { OverviewSkeleton } from "../components/overview/OverviewSkeleton";

export interface DashboardPageProps {
    transactions?: Transaction[];
    loading?: boolean;
    user?: AuthUser | null;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
    transactions = [],
    loading = false,
    user,
}) => {
    const {
        availableMonths,
        effectiveMonth,
        setSelectedMonth,
        canGoNewer,
        canGoOlder,
        goToNewer,
        goToOlder,
        previousLabel,
        stats,
        deltas,
        categories,
        topExpenses,
        rhythm,
    } = useDashboardData(transactions);

    const showSkeleton = loading && transactions.length === 0;
    const monthOptions =
        availableMonths.length > 0 ? availableMonths : [effectiveMonth];

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-xs text-[#78716C]">
                        A month-focused view of your income, spending and
                        saving habits.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex h-9 items-center rounded-full border border-[#EAE5DA] bg-white p-0.5 shadow-2xs">
                        <button
                            type="button"
                            aria-label="Previous month"
                            onClick={goToOlder}
                            disabled={!canGoOlder}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#78716C] transition hover:bg-[#FAF7F0] hover:text-[#1C1917] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <select
                            aria-label="Select month"
                            value={effectiveMonth}
                            onChange={(event) =>
                                setSelectedMonth(event.target.value)
                            }
                            disabled={availableMonths.length === 0}
                            className="h-8 cursor-pointer rounded-full border-0 bg-transparent px-1.5 text-[11px] font-semibold text-[#1C1917] outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {monthOptions.map((month) => (
                                <option key={month} value={month}>
                                    {month}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            aria-label="Next month"
                            onClick={goToNewer}
                            disabled={!canGoNewer}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#78716C] transition hover:bg-[#FAF7F0] hover:text-[#1C1917] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    <Link
                        to="/reports"
                        className="inline-flex items-center gap-1 rounded-full bg-[#9A6B0A] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#825806]"
                    >
                        Full reports
                        <ArrowRight className="h-3 w-3" />
                    </Link>
                </div>
            </div>

            {showSkeleton ? (
                <OverviewSkeleton />
            ) : (
                <>
                    <DashboardHero
                        monthLabel={effectiveMonth}
                        comparisonLabel={previousLabel}
                        stats={stats}
                        deltas={deltas}
                    />

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <IncomeExpenseGraphCard
                                transactions={transactions}
                                accountStart={user?.profileDate}
                            />
                        </div>
                        <CategoryPieCard categories={categories} />
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <TopExpensesCard
                                rows={topExpenses}
                                monthLabel={effectiveMonth}
                            />
                        </div>
                        <MonthlyRhythmCard
                            rhythm={rhythm}
                            stats={stats}
                            monthLabel={effectiveMonth}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default DashboardPage;
