
import React, { useEffect } from "react";
import {
    CalendarRange,
    Filter,
    RotateCcw,
    Search,
    X,
} from "lucide-react";

import type { TransactionCategory } from "../../types/finance";
import { ALL_CATEGORIES } from "./transactionUtils";

import {
    DATE_RANGE_OPTIONS,
    type DateRangeFilter,
    type FilterChip,
    type TypeFilter,
} from "./useTransactionFilters";

export type { TypeFilter } from "./useTransactionFilters";

export type TransactionTabFilter = TypeFilter | "transaction";

export interface TransactionFiltersProps {
    typeFilter: TransactionTabFilter;

    typeCounts: {
        all: number;
        expense: number;
        income: number;
        transaction: number;
    };

    selectedCategory: string;
    selectedAccount: string;
    tableSearch: string;
    filterDialogOpen: boolean;
    activeOtherFilterCount: number;

    months: string[];
    accounts: string[];

    draftMonth: string;
    draftDateRange: DateRangeFilter;
    draftRangeStart: string;
    draftRangeEnd: string;

    activeFilterChips: FilterChip[];

    onTypeFilterChange: (filter: TransactionTabFilter) => void;
    onCategoryChange: (category: TransactionCategory | "all") => void;
    onAccountChange: (account: string) => void;
    onSearchChange: (query: string) => void;

    onToggleFilterDialog: () => void;
    onCloseFilterDialog: () => void;

    onDraftMonthChange: (month: string) => void;
    onDraftDateRangeChange: (range: DateRangeFilter) => void;
    onDraftRangeStartChange: (value: string) => void;
    onDraftRangeEndChange: (value: string) => void;

    onApplyFilters: (event: React.FormEvent) => void;
    onResetFilters: () => void;
    onClearAllFilters: () => void;
}

const TYPE_TABS: {
    id: TransactionTabFilter;
    label: string;
}[] = [
    { id: "all", label: "All" },
    { id: "income", label: "Income" },
    { id: "expense", label: "Expense" },
    { id: "transaction", label: "Transfers" },
];

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
    typeFilter,
    typeCounts,
    selectedCategory,
    selectedAccount,
    tableSearch,
    filterDialogOpen,
    activeOtherFilterCount,
    months,
    accounts,
    draftMonth,
    draftDateRange,
    draftRangeStart,
    draftRangeEnd,
    activeFilterChips,
    onTypeFilterChange,
    onCategoryChange,
    onAccountChange,
    onSearchChange,
    onToggleFilterDialog,
    onCloseFilterDialog,
    onDraftMonthChange,
    onDraftDateRangeChange,
    onDraftRangeStartChange,
    onDraftRangeEndChange,
    onApplyFilters,
    onResetFilters,
    onClearAllFilters,
}) => {
    useEffect(() => {
        if (!filterDialogOpen) return;

        const handleOutsideFilter = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;

            if (target && !target.closest("[data-filter-popover]")) {
                onCloseFilterDialog();
            }
        };

        document.addEventListener("mousedown", handleOutsideFilter);

        return () => {
            document.removeEventListener("mousedown", handleOutsideFilter);
        };
    }, [filterDialogOpen, onCloseFilterDialog]);

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            {/* Transaction Type Tabs */}
            <div className="no-scrollbar inline-flex w-full max-w-full items-center overflow-x-auto rounded-full border border-[#EAE5DA] bg-white p-1 text-xs sm:w-auto">
                {TYPE_TABS.map((tab) => {
                    const active = typeFilter === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onTypeFilterChange(tab.id)}
                            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                active
                                    ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                    : "text-[#78716C] hover:text-[#1C1917]"
                            }`}
                        >
                            <span>{tab.label}</span>

                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums ${
                                    active
                                        ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                        : "bg-[#F5F2EB] text-[#78716C]"
                                }`}
                            >
                                {typeCounts[tab.id]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search and Filters */}
            <div
                className="relative flex w-full flex-wrap items-center gap-2 sm:w-auto"
                data-filter-popover
            >
                {/* Main Search */}
                <div className="relative w-full sm:w-auto">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />

                    <input
                        type="text"
                        value={tableSearch}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search transactions..."
                        className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-3 pl-8 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none sm:w-48 lg:w-56"
                    />
                </div>

                {/* Category Filter */}
                <select
                    aria-label="Filter by category"
                    value={selectedCategory}
                    onChange={(e) =>
                        onCategoryChange(
                            e.target.value as TransactionCategory | "all"
                        )
                    }
                    className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none sm:w-auto"
                >
                    <option value="all">All Categories</option>

                    {ALL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>

                {/* Account Filter */}
                <select
                    aria-label="Filter by account"
                    value={selectedAccount}
                    onChange={(e) => onAccountChange(e.target.value)}
                    className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none sm:w-auto"
                >
                    <option value="all">All Accounts</option>

                    {accounts.map((account) => (
                        <option key={account} value={account}>
                            {account}
                        </option>
                    ))}
                </select>

                {/* Advanced Filter Button */}
                <button
                    type="button"
                    onClick={onToggleFilterDialog}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7] sm:w-auto"
                >
                    <Filter className="h-3.5 w-3.5 text-[#78716C]" />

                    <span>Filter</span>

                    {activeOtherFilterCount > 0 && (
                        <span className="rounded-full bg-[#FDF3D7] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">
                            {activeOtherFilterCount}
                        </span>
                    )}
                </button>

                {/* Advanced Filter Dialog */}
                {filterDialogOpen && (
                    <form
                        onSubmit={onApplyFilters}
                        className="absolute top-11 right-0 z-40 w-[calc(100vw-2rem)] max-w-80 space-y-3 rounded-2xl border border-[#EAE5DA] bg-white p-4 text-xs shadow-xl"
                    >
                        {/* Dialog Header */}
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#736E5E] uppercase">
                                Filters
                            </span>

                            <button
                                type="button"
                                onClick={onCloseFilterDialog}
                                aria-label="Close filters"
                                className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-stone-500 transition hover:bg-stone-100"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>

                        {/* Month */}
                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Month
                            </label>

                            <select
                                value={draftMonth}
                                onChange={(e) =>
                                    onDraftMonthChange(e.target.value)
                                }
                                className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
                            >
                                <option value="all">All Months</option>

                                {months.map((month) => (
                                    <option key={month} value={month}>
                                        {month}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Date Range */}
                        <div>
                            <label className="mb-1 flex items-center gap-1 font-medium text-stone-700">
                                <CalendarRange className="h-3 w-3 text-[#9A6B0A]" />
                                <span>Date range</span>
                            </label>

                            <select
                                value={draftDateRange}
                                onChange={(e) =>
                                    onDraftDateRangeChange(
                                        e.target.value as DateRangeFilter
                                    )
                                }
                                className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
                            >
                                {DATE_RANGE_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            {draftDateRange === "custom" && (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                    <input
                                        type="date"
                                        value={draftRangeStart}
                                        onChange={(e) =>
                                            onDraftRangeStartChange(
                                                e.target.value
                                            )
                                        }
                                        aria-label="Start date"
                                        className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                                    />
                                    <input
                                        type="date"
                                        value={draftRangeEnd}
                                        onChange={(e) =>
                                            onDraftRangeEndChange(
                                                e.target.value
                                            )
                                        }
                                        aria-label="End date"
                                        className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Footer Actions */}
                        <div className="flex items-center justify-between pt-1">
                            <button
                                type="button"
                                onClick={onResetFilters}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#78716C] transition hover:text-[#1C1917]"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset</span>
                            </button>

                            <button
                                type="submit"
                                className="h-8 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                            >
                                Apply
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {activeFilterChips.length > 0 && (
                <div className="flex w-full flex-wrap items-center gap-1.5 border-t border-[#F1EDE3] pt-2.5">
                    {activeFilterChips.map((chip) => (
                        <span
                            key={chip.id}
                            className="inline-flex items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] py-1 pr-1.5 pl-2.5 text-[11px] font-medium text-[#9A6B0A]"
                        >
                            {chip.label}
                            <button
                                type="button"
                                onClick={chip.onRemove}
                                aria-label={`Remove ${chip.label} filter`}
                                className="grid h-4 w-4 cursor-pointer place-items-center rounded-full text-[#9A6B0A]/70 transition hover:bg-[#FCEBBE] hover:text-[#9A6B0A]"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    ))}
                    <button
                        type="button"
                        onClick={onClearAllFilters}
                        className="ml-1 cursor-pointer text-[11px] font-semibold text-[#78716C] underline-offset-2 transition hover:text-[#1C1917] hover:underline"
                    >
                        Clear all
                    </button>
                </div>
            )}
        </div>
    );
};

export default TransactionFilters;
