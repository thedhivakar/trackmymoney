import React, { useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { AuthUser, Transaction } from "../types/finance";
import { CategoryPieCard } from "../components/reports/CategoryPieCard";
import { IncomeExpenseGraphCard } from "../components/reports/IncomeExpenseGraphCard";
import { computeCategoryBreakdown } from "../components/reports/reportUtils";
import { OverviewGoals } from "../components/overview/OverviewGoals";
import { OverviewHeader } from "../components/overview/OverviewHeader";
import { OverviewRecentTransactions } from "../components/overview/OverviewRecentTransactions";
import { OverviewSkeleton } from "../components/overview/OverviewSkeleton";
import { OverviewStatCards } from "../components/overview/OverviewStatCards";
import { useOverviewData } from "../components/overview/useOverviewData";
import { useOverviewGreeting } from "../components/overview/useOverviewGreeting";
import { useStoredGoals } from "../components/overview/useStoredGoals";

export interface OverviewPageProps {
    transactions?: Transaction[];
    loading?: boolean;
    error?: string | null;
    user?: AuthUser | null;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
    transactions = [],
    loading = false,
    error = null,
    user,
}) => {
    const { greeting, quote, dateLabel, loginLabel } =
        useOverviewGreeting(user);
    const { stats, recentTransactions } = useOverviewData(transactions);
    const categoryBreakdown = useMemo(
        () => computeCategoryBreakdown(transactions),
        [transactions]
    );
    const goals = useStoredGoals();

    useEffect(() => {
        if (!error) return;
        toast.error("Could not load your transactions", {
            id: "overview-load-error",
            description: error,
        });
    }, [error]);

    const showSkeleton = loading && transactions.length === 0;

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <OverviewHeader
                greeting={greeting}
                loginLabel={loginLabel}
                quote={quote}
                dateLabel={dateLabel}
            />

            {showSkeleton ? (
                <OverviewSkeleton />
            ) : (
                <>
                    <OverviewStatCards stats={stats} user={user} />

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <IncomeExpenseGraphCard
                                transactions={transactions}
                                accountStart={user?.profileDate}
                            />
                        </div>
                        <CategoryPieCard categories={categoryBreakdown} />
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <OverviewRecentTransactions
                                items={recentTransactions}
                            />
                        </div>
                        <OverviewGoals goals={goals} />
                    </div>
                </>
            )}
        </div>
    );
};

export default OverviewPage;
