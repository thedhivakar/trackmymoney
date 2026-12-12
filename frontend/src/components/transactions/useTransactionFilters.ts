import { useCallback, useMemo, useState } from "react";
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
    | "7d"
    | "30d"
    | "this-month"
    | "this-year";

export const DATE_RANGE_OPTIONS: { value: DateRangeFilter; label: string }[] = [
    { value: "all", label: "All time" },
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
    { value: "this-month", label: "This month" },
    { value: "this-year", label: "This year" },
];

const matchesDateRange = (
    tx: Transaction,
    range: DateRangeFilter,
    now: Date
): boolean => {
    if (range === "all") return true;

    const txDate = parseDateToLocalDate(tx.date);
    if (!txDate) return false;

    if (range === "this-month") {
        return (
            txDate.getFullYear() === now.getFullYear() &&
            txDate.getMonth() === now.getMonth()
        );
    }

    if (range === "this-year") {
        return txDate.getFullYear() === now.getFullYear();
    }

    const days = range === "7d" ? 7 : 30;
    const cutoff = new Date(now);
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - (days - 1));

    const target = new Date(txDate);
    target.setHours(0, 0, 0, 0);

    return target >= cutoff && target <= now;
};

const parseAmountFilter = (value: string): number | null => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

export interface TransactionFilters {
    typeFilter: TransactionTabFilter;
    setTypeFilter: (filter: TransactionTabFilter) => void;
    selectedCategory: string;
    setSelectedCategory: (category: string) => void;
    selectedMonth: string;
    selectedAccount: string;
    selectedDateRange: DateRangeFilter;
    minAmount: string;
    maxAmount: string;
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
    draftMinAmount: string;
    setDraftMinAmount: (amount: string) => void;
    draftMaxAmount: string;
    setDraftMaxAmount: (amount: string) => void;
    draftSearch: string;
    setDraftSearch: (query: string) => void;
    months: string[];
    accounts: string[];
    activeOtherFilterCount: number;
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

export function useTransactionFilters(
    transactions: Transaction[],
    controls: TransactionFilterControls = {}
): TransactionFilters {
    const [typeFilter, setTypeFilter] = useState<TransactionTabFilter>("all");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedMonth, setSelectedMonth] = useState("all");
    const [selectedAccount, setSelectedAccount] = useState("all");
    const [selectedDateRange, setSelectedDateRange] =
        useState<DateRangeFilter>("all");
    const [minAmount, setMinAmount] = useState("");
    const [maxAmount, setMaxAmount] = useState("");
    const [internalSearch, setInternalSearch] = useState("");
    const tableSearch = controls.onSearchChange
        ? (controls.search ?? "")
        : internalSearch;
    const setTableSearch = controls.onSearchChange ?? setInternalSearch;

    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [draftMonth, setDraftMonth] = useState("all");
    const [draftAccount, setDraftAccount] = useState("all");
    const [draftDateRange, setDraftDateRange] =
        useState<DateRangeFilter>("all");
    const [draftMinAmount, setDraftMinAmount] = useState("");
    const [draftMaxAmount, setDraftMaxAmount] = useState("");
    const [draftSearch, setDraftSearch] = useState("");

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
        setDraftMinAmount(minAmount);
        setDraftMaxAmount(maxAmount);
        setDraftSearch(tableSearch);
        setFilterDialogOpen((prev) => !prev);
    }, [
        selectedMonth,
        selectedAccount,
        selectedDateRange,
        minAmount,
        maxAmount,
        tableSearch,
    ]);

    const applyOtherFilters = useCallback(
        (event: React.FormEvent) => {
            event.preventDefault();
            setSelectedMonth(draftMonth);
            setSelectedAccount(draftAccount);
            setSelectedDateRange(draftDateRange);
            setMinAmount(draftMinAmount);
            setMaxAmount(draftMaxAmount);
            setTableSearch(draftSearch);
            setFilterDialogOpen(false);
        },
        [
            draftMonth,
            draftAccount,
            draftDateRange,
            draftMinAmount,
            draftMaxAmount,
            draftSearch,
            setTableSearch,
        ]
    );

    const resetOtherFilters = useCallback(() => {
        setDraftMonth("all");
        setDraftAccount("all");
        setDraftDateRange("all");
        setDraftMinAmount("");
        setDraftMaxAmount("");
        setDraftSearch("");
        setSelectedMonth("all");
        setSelectedAccount("all");
        setSelectedDateRange("all");
        setMinAmount("");
        setMaxAmount("");
        setTableSearch("");
        setFilterDialogOpen(false);
    }, [setTableSearch]);

    const closeFilterDialog = useCallback(() => {
        setFilterDialogOpen(false);
    }, []);

    const activeOtherFilterCount = useMemo(() => {
        let count = 0;
        if (selectedMonth !== "all") count += 1;
        if (selectedAccount !== "all") count += 1;
        if (selectedDateRange !== "all") count += 1;
        if (minAmount.trim() || maxAmount.trim()) count += 1;
        if (tableSearch.trim()) count += 1;
        return count;
    }, [
        selectedMonth,
        selectedAccount,
        selectedDateRange,
        minAmount,
        maxAmount,
        tableSearch,
    ]);

    const baseFilteredTransactions = useMemo(() => {
        const query = tableSearch.toLowerCase().trim();
        const now = new Date();
        const min = parseAmountFilter(minAmount);
        const max = parseAmountFilter(maxAmount);

        return transactions.filter((tx) => {
            const txMonth = deriveMonthFromDate(tx.date, tx.month);
            if (selectedMonth !== "all" && txMonth !== selectedMonth) return false;
            if (
                selectedAccount !== "all" &&
                tx.account !== selectedAccount &&
                tx.toAccount !== selectedAccount
            )
                return false;
            if (selectedCategory !== "all" && tx.category !== selectedCategory)
                return false;
            if (!matchesDateRange(tx, selectedDateRange, now)) return false;

            const absAmount = Math.abs(tx.amount);
            if (min !== null && absAmount < min) return false;
            if (max !== null && absAmount > max) return false;

            if (query) {
                const haystack =
                    `${tx.title} ${tx.subtitle} ${tx.category} ${tx.account} ${tx.toAccount ?? ""} ${tx.type} ${txMonth} ${tx.date} ${tx.referenceId ?? ""} ${tx.paymentMode ?? ""} ${tx.location ?? ""} ${(tx.tags ?? []).join(" ")} ${tx.notes ?? ""}`.toLowerCase();
                if (!haystack.includes(query)) return false;
            }
            return true;
        });
    }, [
        transactions,
        tableSearch,
        selectedMonth,
        selectedAccount,
        selectedCategory,
        selectedDateRange,
        minAmount,
        maxAmount,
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
        selectedDateRange,
        minAmount,
        maxAmount,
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
        draftMinAmount,
        setDraftMinAmount,
        draftMaxAmount,
        setDraftMaxAmount,
        draftSearch,
        setDraftSearch,
        months,
        accounts,
        activeOtherFilterCount,
        typeCounts,
        filteredTransactions,
        applyOtherFilters,
        resetOtherFilters,
    };
}