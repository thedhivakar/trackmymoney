import React from "react";
import { Download, Printer, RotateCcw } from "lucide-react";

export interface ReportHeaderProps {
    availableYears: string[];
    availableMonths: string[];
    effectiveYear: string;
    effectiveMonth: string;
    periodLabel: string;
    hasActiveFilter: boolean;
    exportDisabled?: boolean;
    onYearChange: (year: string) => void;
    onMonthChange: (month: string) => void;
    onResetFilters: () => void;
    onExport: () => void;
    onPrint: () => void;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({
    availableYears,
    availableMonths,
    effectiveYear,
    effectiveMonth,
    periodLabel,
    hasActiveFilter,
    exportDisabled = false,
    onYearChange,
    onMonthChange,
    onResetFilters,
    onExport,
    onPrint,
}) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Financial Reports
                    </h1>
                    <span className="rounded-full border border-[#EAE5DA] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#78716C]">
                        {periodLabel}
                    </span>
                </div>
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

            <span className="mx-0.5 hidden h-5 w-px bg-[#EAE5DA] sm:block" />

            <button
                type="button"
                onClick={onPrint}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
            >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print</span>
            </button>

            <button
                type="button"
                onClick={onExport}
                disabled={exportDisabled}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-3.5 text-xs font-semibold text-white transition hover:bg-[#855C09] disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
            </button>
        </div>
    </div>
);

export default ReportHeader;
