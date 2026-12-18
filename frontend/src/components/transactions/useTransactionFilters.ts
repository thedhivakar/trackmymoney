import { useCallback, useEffect, useMemo, useState } from "react";
import type React from "react";
import type { Transaction, TransactionType } from "../../types/finance";
import {
    deriveMonthFromDate,
    parseDateToLocalDate,
    parseMonthYearTimestamp,
} from "./transactionUtils";

export type TypeFilter = "all" | TransactionType;
export type TransactionTabFilter = TypeFilter | "transaction";
export type DateRangeFilter =
    | "all"
    | "today"
    | "this-week"
    | "this-month"
    | "custom";

export type SortOption =
    | "newest"
    | "oldest"
    | "title-asc"
    | "title-desc"
    | "amount-desc"
    | "amount-asc";

export const DATE_RANGE_OPTIONS: { value: DateRangeFilter; label: string }[] = [
    { value: "all", label: "All time" },
    { value: "today", label: "Today" },
    { value: "this-week", label: "This week" },
    { value: "this-month", label: "This month" },
    { value: "custom", label: "Custom" },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: "newest", label: "Newest added" },
    { value: "oldest", label: "Oldest first" },
    { value: "title-asc", label: "Sort A to Z" },
    { value: "title-desc", label: "Sort Z to A" },
    { value: "amount-desc", label: "Amount: high to low" },
    { value: "amount-asc", label: "Amount: low to high" },
];

const startOfDay = (d: Date): Date => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
};

const endOfDay = (d: Date): Date => {
    const x = new Date(d);
    x.setHours(23, 59, 59, 999);
    return x;
};

const matchesDateRange = (
    tx: Transaction,
    range: DateRangeFilter,
    now: Date,
    customStart?: string,
    customEnd?: string
): boolean => {
    if (range === "all") return true;

    const txDate = parseDateToLocalDate(tx.date);
    if (!txDate) return false;
    const day = startOfDay(txDate);

    if (range === "today") {
        return day.getTime() === startOfDay(now).getTime();
    }

    if (range === "this-week") {
        const start = startOfDay(now);
        // Week starts Monday.
        const diff = (start.getDay() + 6) % 7;
        start.setDate(start.getDate() - diff);
        const end = endOfDay(start);
        end.setDate(start.getDate() + 6);
        return day >= start && day <= end;
    }

    if (range === "this-month") {
        return (
            txDate.getFullYear() === now.getFullYear() &&
            txDate.getMonth() === now.getMonth()
        );
    }

    // custom
    const from = customStart ? parseDateToLocalDate(customStart) : null;
    const to = customEnd ? parseDateToLocalDate(customEnd) : null;
    if (!from && !to) return true;
    if (from && day < startOfDay(from)) return false;
    if (to && day > startOfDay(to)) return false;
    return true;
};

export interface FilterChip {
    id: string;
    label: string;
    onRemove: () => void;
}

export interface TransactionFilters {
    typeFilter: TransactionTabFilter;
    setTypeFilter: (filter: TransactionTabFilter) => void;
    selectedCategory: string;
    setSelectedCategory: (category: string) => void;
    selectedMonth: string;
    selectedAccount: string;
    setSelectedAccount: (account: string) => void;
    selectedDateRange: DateRangeFilter;
    customRangeStart: string;
    customRangeEnd: string;
    sortOption: SortOption;
    setSortOption: (option: SortOption) => void;
    tableSearch: string;
    setTableSearch: (query: string) => void;
    filterDialogOpen: boolean;
    toggleFilterDialog: () => void;
    closeFilterDialog: () => void;
    draftMonth: string;
    setDraftMonth: (month: string) => void;
    draftAccount: string;
    setDraftAccount: (account: string) => void;
    draftDateRange: DateRangeFilter;
    setDraftDateRange: (range: DateRangeFilter) => void;
    draftRangeStart: string;
    setDraftRangeStart: (value: string) => void;
    draftRangeEnd: string;
    setDraftRangeEnd: (value: string) => void;
    months: string[];
    accounts: string[];
    activeOtherFilterCount: number;
    activeFilterChips: FilterChip[];
    hasActiveFilters: boolean;
    clearAllFilters: () => void;
    typeCounts: {
        all: number;
        expense: number;
        income: number;
        transaction: number;
    };
    filteredTransactions: Transaction[];
    applyOtherFilters: (event: React.FormEvent) => void;
    resetOtherFilters: () => void;
}

export interface TransactionFilterControls {
    search?: string;
    onSearchChange?: (query: string) => void;
}

const STORAGE_KEY = "trackmymoney:transaction-filters:v1";

interface PersistedFilters {
    typeFilter: TransactionTabFilter;
    selectedCategory: string;
    selectedMonth: string;
    selectedAccount: string;
    selectedDateRange: DateRangeFilter;
    customRangeStart: string;
    customRangeEnd: string;
    sortOption: SortOption;
}

const readPersistedFilters = (): Partial<PersistedFilters> => {
    if (typeof window === "undefined") return {};
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw) as Partial<PersistedFilters>;
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
};

export function useTransactionFilters(
    transactions: Transaction[],
    controls: TransactionFilterControls = {}
): TransactionFilters {
    const persisted = useMemo(() => readPersistedFilters(), []);

    const [typeFilter, setTypeFilterState] = useState<TransactionTabFilter>(
        persisted.typeFilter ?? "all"
    );
    const [selectedCategory, setSelectedCategoryState] = useState(
        persisted.selectedCategory ?? "all"
    );
    const [selectedMonth, setSelectedMonthState] = useState(
        persisted.selectedMonth ?? "all"
    );
    const [selectedAccount, setSelectedAccountState] = useState(
        persisted.selectedAccount ?? "all"
    );
    const [selectedDateRange, setSelectedDateRangeState] =
        useState<DateRangeFilter>(persisted.selectedDateRange ?? "all");
    const [customRangeStart, setCustomRangeStartState] = useState(
        persisted.customRangeStart ?? ""
    );
    const [customRangeEnd, setCustomRangeEndState] = useState(
        persisted.customRangeEnd ?? ""
    );
    const [sortOption, setSortOptionState] = useState<SortOption>(
        persisted.sortOption ?? "newest"
    );

    const [internalSearch, setInternalSearch] = useState("");
    const tableSearch = controls.onSearchChange
        ? (controls.search ?? "")
        : internalSearch;
    const setTableSearch = controls.onSearchChange ?? setInternalSearch;

    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [draftMonth, setDraftMonth] = useState(selectedMonth);
    const [draftAccount, setDraftAccount] = useState(selectedAccount);
    const [draftDateRange, setDraftDateRange] =
        useState<DateRangeFilter>(selectedDateRange);
    const [draftRangeStart, setDraftRangeStart] = useState(customRangeStart);
    const [draftRangeEnd, setDraftRangeEnd] = useState(customRangeEnd);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const payload: PersistedFilters = {
            typeFilter,
            selectedCategory,
            selectedMonth,
            selectedAccount,
            selectedDateRange,
            customRangeStart,
            customRangeEnd,
            sortOption,
        };
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } catch {
            // Ignore storage quota / privacy-mode failures.
        }
    }, [
        typeFilter,
        selectedCategory,
        selectedMonth,
        selectedAccount,
        selectedDateRange,
        customRangeStart,
        customRangeEnd,
        sortOption,
    ]);

    const months = useMemo(
        () =>
            Array.from(
                new Set(
                    transactions
                        .map((t) => deriveMonthFromDate(t.date, t.month))
                        .filter(Boolean)
                )
            ).sort(
                (a, b) => parseMonthYearTimestamp(b) - parseMonthYearTimestamp(a)
            ),
        [transactions]
    );

    const accounts = useMemo(
        () =>
            Array.from(
                new Set(
                    transactions
                        .flatMap((t) => [t.account, t.toAccount])
                        .filter((name): name is string => Boolean(name))
                )
            ),
        [transactions]
    );

    const toggleFilterDialog = useCallback(() => {
        setDraftMonth(selectedMonth);
        setDraftAccount(selectedAccount);
        setDraftDateRange(selectedDateRange);
        setDraftRangeStart(customRangeStart);
        setDraftRangeEnd(customRangeEnd);
        setFilterDialogOpen((prev) => !prev);
    }, [
        selectedMonth,
        selectedAccount,
        selectedDateRange,
        customRangeStart,
        customRangeEnd,
    ]);

    const applyOtherFilters = useCallback(
        (event: React.FormEvent) => {
            event.preventDefault();
            setSelectedMonthState(draftMonth);
            setSelectedAccountState(draftAccount);
            setSelectedDateRangeState(draftDateRange);
            setCustomRangeStartState(draftRangeStart);
            setCustomRangeEndState(draftRangeEnd);
            setFilterDialogOpen(false);
        },
        [
            draftMonth,
            draftAccount,
            draftDateRange,
            draftRangeStart,
            draftRangeEnd,
        ]
    );

    const resetOtherFilters = useCallback(() => {
        setDraftMonth("all");
        setDraftAccount("all");
        setDraftDateRange("all");
        setDraftRangeStart("");
        setDraftRangeEnd("");
        setSelectedMonthState("all");
        setSelectedAccountState("all");
        setSelectedDateRangeState("all");
        setCustomRangeStartState("");
        setCustomRangeEndState("");
        setFilterDialogOpen(false);
    }, []);

    const closeFilterDialog = useCallback(() => {
        setFilterDialogOpen(false);
    }, []);

    const setTypeFilter = useCallback(
        (filter: TransactionTabFilter) => setTypeFilterState(filter),
        []
    );
    const setSelectedCategory = useCallback(
        (category: string) => setSelectedCategoryState(category),
        []
    );
    const setSortOption = useCallback(
        (option: SortOption) => setSortOptionState(option),
        []
    );

    const clearAllFilters = useCallback(() => {
        setTypeFilterState("all");
        setSelectedCategoryState("all");
        setSelectedMonthState("all");
        setSelectedAccountState("all");
        setSelectedDateRangeState("all");
        setCustomRangeStartState("");
        setCustomRangeEndState("");
        setTableSearch("");
    }, [setTableSearch]);

    const activeOtherFilterCount = useMemo(() => {
        let count = 0;
        if (selectedMonth !== "all") count += 1;
        if (selectedDateRange !== "all") count += 1;
        return count;
    }, [selectedMonth, selectedDateRange]);

    const activeFilterChips = useMemo<FilterChip[]>(() => {
        const chips: FilterChip[] = [];
        if (tableSearch.trim()) {
            chips.push({
                id: "search",
                label: `Search: "${tableSearch.trim()}"`,
                onRemove: () => setTableSearch(""),
            });
        }
        if (typeFilter !== "all") {
            chips.push({
                id: "type",
                label:
                    typeFilter === "transaction"
                        ? "Transfers"
                        : typeFilter === "income"
                          ? "Income"
                          : "Expenses",
                onRemove: () => setTypeFilterState("all"),
            });
        }
        if (selectedCategory !== "all") {
            chips.push({
                id: "category",
                label: `Category: ${selectedCategory}`,
                onRemove: () => setSelectedCategoryState("all"),
            });
        }
        if (selectedMonth !== "all") {
            chips.push({
                id: "month",
                label: selectedMonth,
                onRemove: () => setSelectedMonthState("all"),
            });
        }
        if (selectedAccount !== "all") {
            chips.push({
                id: "account",
                label: `Account: ${selectedAccount}`,
                onRemove: () => setSelectedAccountState("all"),
            });
        }
        if (selectedDateRange !== "all") {
            const label =
                DATE_RANGE_OPTIONS.find(
                    (opt) => opt.value === selectedDateRange
                )?.label ?? selectedDateRange;
            chips.push({
                id: "date-range",
                label:
                    selectedDateRange === "custom" &&
                    (customRangeStart || customRangeEnd)
                        ? `${customRangeStart || "…"} → ${customRangeEnd || "Today"}`
                        : label,
                onRemove: () => {
                    setSelectedDateRangeState("all");
                    setCustomRangeStartState("");
                    setCustomRangeEndState("");
                },
            });
        }
        return chips;
    }, [
        tableSearch,
        setTableSearch,
        typeFilter,
        selectedCategory,
        selectedMonth,
        selectedAccount,
        selectedDateRange,
        customRangeStart,
        customRangeEnd,
    ]);

    const hasActiveFilters = activeFilterChips.length > 0;

    const baseFilteredTransactions = useMemo(() => {
        const query = tableSearch.toLowerCase().trim();
        const now = new Date();

        return transactions
            .filter((tx) => {
                const txMonth = deriveMonthFromDate(tx.date, tx.month);
                if (selectedMonth !== "all" && txMonth !== selectedMonth)
                    return false;
                if (
                    selectedAccount !== "all" &&
                    tx.account !== selectedAccount &&
                    tx.toAccount !== selectedAccount
                )
                    return false;
                if (
                    selectedCategory !== "all" &&
                    tx.category !== selectedCategory
                )
                    return false;
                if (
                    !matchesDateRange(
                        tx,
                        selectedDateRange,
                        now,
                        customRangeStart,
                        customRangeEnd
                    )
                )
                    return false;

                if (query) {
                    const haystack =
                        `${tx.title} ${tx.subtitle} ${tx.category} ${tx.account} ${tx.toAccount ?? ""} ${tx.type} ${txMonth} ${tx.date} ${tx.referenceId ?? ""} ${tx.paymentMode ?? ""} ${tx.location ?? ""} ${(tx.tags ?? []).join(" ")} ${tx.notes ?? ""}`.toLowerCase();
                    if (!haystack.includes(query)) return false;
                }
                return true;
            })
            .sort((a, b) => {
                const ta = parseDateToLocalDate(a.date)?.getTime() ?? 0;
                const tb = parseDateToLocalDate(b.date)?.getTime() ?? 0;

                switch (sortOption) {
                    case "oldest":
                        return ta - tb;
                    case "title-asc":
                        return a.title.localeCompare(b.title);
                    case "title-desc":
                        return b.title.localeCompare(a.title);
                    case "amount-desc":
                        return Math.abs(b.amount) - Math.abs(a.amount);
                    case "amount-asc":
                        return Math.abs(a.amount) - Math.abs(b.amount);
                    case "newest":
                    default:
                        return tb - ta;
                }
            });
    }, [
        transactions,
        tableSearch,
        selectedMonth,
        selectedAccount,
        selectedCategory,
        selectedDateRange,
        customRangeStart,
        customRangeEnd,
        sortOption,
    ]);

    const typeCounts = useMemo(() => {
        let expense = 0;
        let income = 0;
        let transaction = 0;
        for (const tx of baseFilteredTransactions) {
            if (tx.type === "income") income += 1;
            else if (tx.type === "expense") expense += 1;
            else transaction += 1;
        }
        return {
            all: baseFilteredTransactions.length,
            expense,
            income,
            transaction,
        };
    }, [baseFilteredTransactions]);

    const filteredTransactions = useMemo(() => {
        if (typeFilter === "all") return baseFilteredTransactions;
        return baseFilteredTransactions.filter((tx) => tx.type === typeFilter);
    }, [baseFilteredTransactions, typeFilter]);

    return {
        typeFilter,
        setTypeFilter,
        selectedCategory,
        setSelectedCategory,
        selectedMonth,
        selectedAccount,
        setSelectedAccount: setSelectedAccountState,
        selectedDateRange,
        customRangeStart,
        customRangeEnd,
        sortOption,
        setSortOption,
        tableSearch,
        setTableSearch,
        filterDialogOpen,
        toggleFilterDialog,
        closeFilterDialog,
        draftMonth,
        setDraftMonth,
        draftAccount,
        setDraftAccount,
        draftDateRange,
        setDraftDateRange,
        draftRangeStart,
        setDraftRangeStart,
        draftRangeEnd,
        setDraftRangeEnd,
        months,
        accounts,
        activeOtherFilterCount,
        activeFilterChips,
        hasActiveFilters,
        clearAllFilters,
        typeCounts,
        filteredTransactions,
        applyOtherFilters,
        resetOtherFilters,
    };
}
