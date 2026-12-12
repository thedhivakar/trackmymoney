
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
    tableSearch: string;
    filterDialogOpen: boolean;
    activeOtherFilterCount: number;

    months: string[];
    accounts: string[];

    draftMonth: string;
    draftAccount: string;
    draftDateRange: DateRangeFilter;
    draftMinAmount: string;
    draftMaxAmount: string;
    draftSearch: string;

    onTypeFilterChange: (filter: TransactionTabFilter) => void;
    onCategoryChange: (category: TransactionCategory | "all") => void;
    onSearchChange: (query: string) => void;

    onToggleFilterDialog: () => void;
    onCloseFilterDialog: () => void;

    onDraftMonthChange: (month: string) => void;
    onDraftAccountChange: (account: string) => void;
    onDraftDateRangeChange: (range: DateRangeFilter) => void;
    onDraftMinAmountChange: (amount: string) => void;
    onDraftMaxAmountChange: (amount: string) => void;
    onDraftSearchChange: (value: string) => void;

    onApplyFilters: (event: React.FormEvent) => void;
    onResetFilters: () => void;
}

const TYPE_TABS: {
    id: TransactionTabFilter;
    label: string;
}[] = [
    { id: "all", label: "All" },
    { id: "income", label: "Income" },
    { id: "expense", label: "Expense" },
    { id: "transaction", label: "Transaction" },
];

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
    typeFilter,
    typeCounts,
    selectedCategory,
    tableSearch,
    filterDialogOpen,
    activeOtherFilterCount,
    months,
    accounts,
    draftMonth,
    draftAccount,
    draftDateRange,
    draftMinAmount,
    draftMaxAmount,
    draftSearch,
    onTypeFilterChange,
    onCategoryChange,
    onSearchChange,
    onToggleFilterDialog,
    onCloseFilterDialog,
    onDraftMonthChange,
    onDraftAccountChange,
    onDraftDateRangeChange,
    onDraftMinAmountChange,
    onDraftMaxAmountChange,
    onDraftSearchChange,
    onApplyFilters,
    onResetFilters,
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
        <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Transaction Type Tabs */}
            <div className="inline-flex items-center rounded-full border border-[#EAE5DA] bg-white p-1 text-xs">
                {TYPE_TABS.map((tab) => {
                    const active = typeFilter === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onTypeFilterChange(tab.id)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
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
                className="relative flex flex-wrap items-center gap-2"
                data-filter-popover
            >
                {/* Main Search */}
                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />

                    <input
                        type="text"
                        value={tableSearch}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search transactions..."
                        className="h-9 w-48 rounded-xl border border-[#EAE5DA] bg-white pr-3 pl-8 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none sm:w-56"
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
                    className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                >
                    <option value="all">All Categories</option>

                    {ALL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>

                {/* Advanced Filter Button */}
                <button
                    type="button"
                    onClick={onToggleFilterDialog}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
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
                        className="absolute top-11 right-0 z-40 w-80 space-y-3 rounded-2xl border border-[#EAE5DA] bg-white p-4 text-xs shadow-xl"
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

                        {/* Search */}
                        <div>
                            <label
                                htmlFor="draft-filter-search"
                                className="mb-1 block font-medium text-stone-700"
                            >
                                Search
                            </label>

                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />

                                <input
                                    id="draft-filter-search"
                                    type="text"
                                    value={draftSearch}
                                    onChange={(e) =>
                                        onDraftSearchChange(e.target.value)
                                    }
                                    placeholder="Search transactions..."
                                    className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] pr-3 pl-8 focus:border-[#9A6B0A] focus:outline-none"
                                />
                            </div>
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
                        </div>

                        {/* Account */}
                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Account
                            </label>

                            <select
                                value={draftAccount}
                                onChange={(e) =>
                                    onDraftAccountChange(e.target.value)
                                }
                                className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
                            >
                                <option value="all">All Accounts</option>

                                {accounts.map((account) => (
                                    <option key={account} value={account}>
                                        {account}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Amount Range */}
                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Amount Range
                            </label>

                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={draftMinAmount}
                                    onChange={(e) =>
                                        onDraftMinAmountChange(e.target.value)
                                    }
                                    placeholder="Min amount"
                                    aria-label="Minimum amount"
                                    className="h-9 min-w-0 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
                                />

                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={draftMaxAmount}
                                    onChange={(e) =>
                                        onDraftMaxAmountChange(e.target.value)
                                    }
                                    placeholder="Max amount"
                                    aria-label="Maximum amount"
                                    className="h-9 min-w-0 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
                                />
                            </div>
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
        </div>
    );
};

export default TransactionFilters;
