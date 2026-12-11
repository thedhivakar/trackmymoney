import React, { useEffect } from "react";
import { toast } from "sonner";
import type { Transaction } from "../types/finance";
import { MonthlyCashFlowTable } from "../components/reports/MonthlyCashFlowTable";
import { ReportHeader } from "../components/reports/ReportHeader";
import { useReportFilters } from "../components/reports/useReportFilters";

export interface ReportPageProps {
    transactions: Transaction[];
    loading?: boolean;
    error?: string | null;
}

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
        hasActiveFilter,
        handleYearChange,
        handleMonthChange,
        resetFilters,
    } = useReportFilters(transactions ?? []);

    useEffect(() => {
        if (!error) return;
        toast.error("Could not load report data", {
            id: "reports-load-error",
            description: error,
        });
    }, [error]);

    return (
        <div className="font-inter space-y-6 p-6 text-stone-900 sm:p-8">
            <ReportHeader
                availableYears={availableYears}
                availableMonths={availableMonths}
                effectiveYear={effectiveYear}
                effectiveMonth={effectiveMonth}
                hasActiveFilter={hasActiveFilter}
                onYearChange={handleYearChange}
                onMonthChange={handleMonthChange}
                onResetFilters={resetFilters}
            />

            <MonthlyCashFlowTable
                loading={loading}
                rows={monthlySummary}
                effectiveYear={effectiveYear}
            />
        </div>
    );
};

export default ReportPage;
