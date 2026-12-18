import React, { useEffect, useRef, useState } from "react";
import { Download, Filter, Printer, RotateCcw } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
import { PrimaryActionButton } from "../ui/PrimaryActionButton";
import { SelectDropdown } from "../ui/SelectDropdown";

export interface ReportHeaderProps {
    availableYears: string[];
    availableMonths: string[];
    effectiveYear: string;
    effectiveMonth: string;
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
    hasActiveFilter,
    exportDisabled = false,
    onYearChange,
    onMonthChange,
    onResetFilters,
    onExport,
    onPrint,
}) => {
    const [open, setOpen] = useState(false);
    const popoverRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) return;
        const handleOutside = (event: MouseEvent) => {
            const target = event.target as Node | null;
            if (popoverRef.current && target && !popoverRef.current.contains(target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, [open]);

    const activeCount = (effectiveYear !== "all" ? 1 : 0) + (effectiveMonth !== "all" ? 1 : 0);

    return (
        <PageHeader
            title="Reports & Analytics"
            subtitle="Analyze cash flow, spending patterns, and financial trends"
            action={
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative" ref={popoverRef}>
                        <button
                            type="button"
                            onClick={() => setOpen((v) => !v)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
                        >
                            <Filter className="h-3.5 w-3.5 text-[#78716C]" />
                            <span>Filter</span>
                            {activeCount > 0 && (
                                <span className="rounded-full bg-[#FDF3D7] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">
                                    {activeCount}
                                </span>
                            )}
                        </button>

                        {open && (
                            <div className="absolute right-0 top-11 z-40 w-[min(20rem,calc(100vw-2rem))] space-y-3 rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-xl">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-semibold tracking-[0.06em] text-[#736E5E] uppercase">
                                        Filters
                                    </span>
                                    {hasActiveFilter && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onResetFilters();
                                                setOpen(false);
                                            }}
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#78716C] hover:text-[#1C1917]"
                                        >
                                            <RotateCcw className="h-3 w-3" />
                                            Reset
                                        </button>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-[11px] font-medium text-stone-700">
                                        Year
                                    </label>
                                    <SelectDropdown
                                        aria-label="Filter by year"
                                        value={effectiveYear}
                                        onChange={onYearChange}
                                        options={[
                                            { value: "all", label: "All Years" },
                                            ...availableYears.map((year) => ({
                                                value: year,
                                                label: year,
                                            })),
                                        ]}
                                        className="sm:w-full"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[11px] font-medium text-stone-700">
                                        Month
                                    </label>
                                    <SelectDropdown
                                        aria-label="Filter by month"
                                        value={effectiveMonth}
                                        onChange={onMonthChange}
                                        options={[
                                            { value: "all", label: "All Months" },
                                            ...availableMonths.map((month) => ({
                                                value: month,
                                                label: month,
                                            })),
                                        ]}
                                        className="sm:w-full"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onPrint}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
                    >
                        <Printer className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Print</span>
                    </button>

                    <PrimaryActionButton
                        onClick={onExport}
                        disabled={exportDisabled}
                        icon={<Download className="h-3.5 w-3.5" />}
                        className="px-3.5 shadow-none"
                    >
                        Export CSV
                    </PrimaryActionButton>
                </div>
            }
        />
    );
};

export default ReportHeader;
