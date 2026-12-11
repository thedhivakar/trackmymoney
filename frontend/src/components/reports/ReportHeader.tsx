import React from "react";
import { ChartColumn, RotateCcw } from "lucide-react";

export interface ReportHeaderProps {
    availableYears: string[];
    availableMonths: string[];
    effectiveYear: string;
    effectiveMonth: string;
    hasActiveFilter: boolean;
    onYearChange: (year: string) => void;
    onMonthChange: (month: string) => void;
    onResetFilters: () => void;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({
    availableYears,
    availableMonths,
    effectiveYear,
    effectiveMonth,
    hasActiveFilter,
    onYearChange,
    onMonthChange,
    onResetFilters,
}) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]">
                <ChartColumn className="h-5 w-5" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Financial Reports
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Analyze income, spending patterns, and monthly cash flow
                </p>
            </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
            <select
                aria-label="Filter by year"
                value={effectiveYear}
                onChange={(e) => onYearChange(e.target.value)}
                className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
            >
                <option value="all">All Years</option>
                {availableYears.map((year) => (
                    <option key={year} value={year}>
                        {year}
                    </option>
                ))}
            </select>

            <select
                aria-label="Filter by month"
                value={effectiveMonth}
                onChange={(e) => onMonthChange(e.target.value)}
                className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
            >
                <option value="all">All Months</option>
                {availableMonths.map((month) => (
                    <option key={month} value={month}>
                        {month}
                    </option>
                ))}
            </select>

            {hasActiveFilter && (
                <button
                    type="button"
                    onClick={onResetFilters}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                </button>
            )}
        </div>
    </div>
);

export default ReportHeader;
