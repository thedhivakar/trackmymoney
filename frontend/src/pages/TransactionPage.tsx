import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import {
    AllCommunityModule,
    ModuleRegistry,
    themeQuartz,
    type CellClickedEvent,
    type ColDef,
    type GridReadyEvent,
    type ICellRendererParams,
} from "ag-grid-community";
import type {
    Transaction,
    TransactionCategory,
    TransactionType,
} from "../types/finance";

ModuleRegistry.registerModules([AllCommunityModule]);

type TypeFilter = "all" | TransactionType;

export interface TransactionPageProps {
    transactions: Transaction[];
    loading?: boolean;
    error?: string | null;
    pageSize?: number;
    externalSearchQuery?: string;
    onAddTransaction: (
        transaction: Omit<Transaction, "id">
    ) => Promise<Transaction | void> | Transaction | void;
    onSelectTransaction?: (transaction: Transaction) => void;
    onUpdateTransaction: (
        transaction: Transaction
    ) => Promise<Transaction | void> | Transaction | void;
    onDeleteTransaction: (id: string) => Promise<void> | void;
}

type RawTransaction = Transaction & {
    _id?: string;
    id?: string;
};

const normalizeTransaction = (raw: RawTransaction): Transaction => ({
    ...raw,
    id: String(raw.id ?? raw._id ?? ""),
});

const ALL_CATEGORIES: TransactionCategory[] = [
    "Health",
    "Freelance",
    "Food & Dining",
    "Learning",
    "Travel",
    "Entertainment",
    "Groceries",
    "Bills & Utilities",
    "Income",
    "Shopping",
];

const WARM_BADGE_CLASS =
    "bg-[#FDF3D7] text-[#9A6B0A] border-[#F4E3B2]";

const CATEGORY_META: Record<
    TransactionCategory,
    { icon: string; badge: string; iconBox: string }
> = {
    Health: {
        icon: "❤️",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Freelance: {
        icon: "💼",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    "Food & Dining": {
        icon: "🍴",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Learning: {
        icon: "🎓",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Travel: {
        icon: "🚌",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Entertainment: {
        icon: "🎬",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Groceries: {
        icon: "🛒",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    "Bills & Utilities": {
        icon: "⚡",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Income: {
        icon: "💰",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    Shopping: {
        icon: "🛍️",
        badge: WARM_BADGE_CLASS,
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
};

const lightGridTheme = themeQuartz.withParams({
    fontFamily:
        '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: 13,
    headerFontSize: 11.5,
    headerFontWeight: 600,
    headerTextColor: "#736E5E",
    textColor: "#1C1917",
    backgroundColor: "#FFFFFF",
    headerBackgroundColor: "#FCFBF7",
    rowHoverColor: "#FAF7F0",
    selectedRowBackgroundColor: "#FDF3D7",
    borderColor: "#EFECE4",
    accentColor: "#9A6B0A",
    wrapperBorderRadius: 0,
    cellHorizontalPadding: 14,
    rowHeight: 58,
    headerHeight: 44,
});

const HEADER_BASE_CLASS =
    "uppercase tracking-[0.06em] text-[11.5px] font-semibold text-[#736E5E]";

const CHECKBOX_BASE_CLASS =
    "h-3.5 w-3.5 shrink-0 cursor-pointer appearance-none rounded-[4px] border border-[#C8C2B6] bg-white transition checked:border-[#9A6B0A] checked:bg-[#9A6B0A] focus:outline-none";

const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.abs(value)
    );

const formatSpacedINR = (amount: number): string => `₹${formatINR(amount)}`;

const formatMonthKey = (dateObj: Date): string =>
    new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" })
        .format(dateObj)
        .replace(" ", ", ");

const getCurrentMonthLabel = (): string => formatMonthKey(new Date());

const getTodayFormatted = (): string =>
    new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(new Date());

const getCurrentTimeFormatted = (): string =>
    new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(new Date());

interface OpenMenuState {
    id: string;
    top: number;
    left: number;
}

const TradingUpArrowIcon: React.FC<{ className?: string }> = ({
    className = "h-5 w-5",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
    </svg>
);

const TradingDownArrowIcon: React.FC<{ className?: string }> = ({
    className = "h-5 w-5",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
        <polyline points="16 17 22 17 22 11" />
    </svg>
);

const FilterIcon: React.FC<{ className?: string }> = ({
    className = "h-3.5 w-3.5",
}) => (
    <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <path d="M3 5h14l-5.5 6.5V16l-3 1.5v-6L3 5z" />
    </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const TrashIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
    </svg>
);

const TransactionFormModal: React.FC<{
    mode: "add" | "edit";
    initialTransaction?: Transaction | null;
    accounts: string[];
    defaultMonth: string;
    onClose: () => void;
    onSave: (
        payload: Omit<Transaction, "id">,
        existing?: Transaction
    ) => Promise<void> | void;
}> = ({
    mode,
    initialTransaction,
    accounts,
    defaultMonth,
    onClose,
    onSave,
}) => {
        const [title, setTitle] = useState(initialTransaction?.title ?? "");
        const [subtitle, setSubtitle] = useState(initialTransaction?.subtitle ?? "");
        const [category, setCategory] = useState<TransactionCategory>(
            initialTransaction?.category ?? "Food & Dining"
        );
        const [account, setAccount] = useState(
            initialTransaction?.account ?? accounts[0] ?? "UPI"
        );
        const [type, setType] = useState<TransactionType>(
            initialTransaction?.type ?? "expense"
        );
        const [absAmount, setAbsAmount] = useState(
            initialTransaction ? Math.abs(initialTransaction.amount).toString() : ""
        );
        const [date, setDate] = useState(
            initialTransaction?.date ?? getTodayFormatted()
        );
        const [time, setTime] = useState(
            initialTransaction?.time ?? getCurrentTimeFormatted()
        );
        const [notes, setNotes] = useState(initialTransaction?.notes ?? "");
        const [submitting, setSubmitting] = useState(false);
        const [formError, setFormError] = useState<string | null>(null);

        const inputClasses =
            "border-[#EAE5DA] bg-[#FCFBF7] text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A]";

        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            setFormError(null);
            setSubmitting(true);
            try {
                const numeric = Math.abs(Number(absAmount) || 0);
                const signedAmount = type === "expense" ? -numeric : numeric;

                await onSave(
                    {
                        ...(initialTransaction ?? {}),
                        title: title.trim() || "Untitled Transaction",
                        subtitle: subtitle.trim() || category,
                        category,
                        account: account.trim() || "UPI",
                        type,
                        amount: signedAmount,
                        date: date.trim() || getTodayFormatted(),
                        time: time.trim() || getCurrentTimeFormatted(),
                        month: initialTransaction?.month ?? defaultMonth,
                        referenceId: initialTransaction?.referenceId,
                        notes: notes.trim() || undefined,
                    },
                    initialTransaction ?? undefined
                );
            } catch (err) {
                setFormError(
                    err instanceof Error ? err.message : "Could not save transaction."
                );
            } finally {
                setSubmitting(false);
            }
        };

        return (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
                onClick={onClose}
            >
                <div
                    className="font-inter w-full max-w-md rounded-2xl border border-[#EAE5DA] bg-white p-6 text-stone-900 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-semibold">
                            {mode === "add" ? "Add Transaction" : "Edit Transaction"}
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-stone-100"
                        >
                            ✕
                        </button>
                    </div>

                    {formError && (
                        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
                            {formError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Pharmacy"
                                    required
                                    className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Merchant / Subtitle
                                </label>
                                <input
                                    type="text"
                                    value={subtitle}
                                    onChange={(e) => setSubtitle(e.target.value)}
                                    placeholder="e.g., Medical store"
                                    className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Type
                                </label>
                                <select
                                    value={type}
                                    onChange={(e) => setType(e.target.value as TransactionType)}
                                    className={`h-9 w-full cursor-pointer rounded-xl border px-2.5 focus:outline-none ${inputClasses}`}
                                >
                                    <option value="expense">Expense</option>
                                    <option value="income">Income</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={absAmount}
                                    onChange={(e) => setAbsAmount(e.target.value)}
                                    placeholder="0"
                                    required
                                    className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Category
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) =>
                                        setCategory(e.target.value as TransactionCategory)
                                    }
                                    className={`h-9 w-full cursor-pointer rounded-xl border px-2.5 focus:outline-none ${inputClasses}`}
                                >
                                    {ALL_CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Account
                                </label>
                                <select
                                    value={account}
                                    onChange={(e) => setAccount(e.target.value)}
                                    className={`h-9 w-full cursor-pointer rounded-xl border px-2.5 focus:outline-none ${inputClasses}`}
                                >
                                    {Array.from(
                                        new Set([
                                            ...accounts,
                                            "UPI",
                                            "Bank Account",
                                            "Credit Card",
                                            "Cash",
                                        ])
                                    ).map((acc) => (
                                        <option key={acc} value={acc}>
                                            {acc}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Date
                                </label>
                                <input
                                    type="text"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Time
                                </label>
                                <input
                                    type="text"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Notes
                            </label>
                            <textarea
                                rows={2}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Optional notes..."
                                className={`w-full rounded-xl border p-2.5 focus:outline-none ${inputClasses}`}
                            />
                        </div>

                        <div className="mt-4 flex justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={submitting}
                                className="h-9 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-4 font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="h-9 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-5 font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE] disabled:opacity-50"
                            >
                                {submitting
                                    ? "Saving..."
                                    : mode === "add"
                                        ? "Add Transaction"
                                        : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

export const TransactionPage: React.FC<TransactionPageProps> = ({
    transactions,
    loading = false,
    error = null,
    pageSize = 6,
    externalSearchQuery = "",
    onAddTransaction,
    onSelectTransaction,
    onUpdateTransaction,
    onDeleteTransaction,
}) => {
    const navigate = useNavigate();
    const gridRef = useRef<AgGridReact<Transaction>>(null);

    const [activeTransactions, setActiveTransactions] = useState<Transaction[]>(
        () => (transactions ?? []).map(normalizeTransaction)
    );

    useEffect(() => {
        setActiveTransactions((transactions ?? []).map(normalizeTransaction));
    }, [transactions]);

    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
    const [selectedCategory, setSelectedCategory] = useState("all");

    const [selectedMonth, setSelectedMonth] = useState<string>("all");
    const [selectedAccount, setSelectedAccount] = useState("all");
    const [tableSearch, setTableSearch] = useState(externalSearchQuery);

    useEffect(() => {
        setTableSearch(externalSearchQuery);
    }, [externalSearchQuery]);

    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [draftMonth, setDraftMonth] = useState<string>("all");
    const [draftAccount, setDraftAccount] = useState<string>("all");
    const [draftSearch, setDraftSearch] = useState<string>("");

    const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
    const [bulkDeleting, setBulkDeleting] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] =
        useState<Transaction | null>(null);
    const [openMenu, setOpenMenu] = useState<OpenMenuState | null>(null);

    useEffect(() => {
        setCurrentPage(1);
    }, [
        typeFilter,
        tableSearch,
        selectedMonth,
        selectedAccount,
        selectedCategory,
    ]);

    useEffect(() => {
        if (!openMenu) return;
        const handleOutsideClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (target && !target.closest("[data-row-menu]")) {
                setOpenMenu(null);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [openMenu]);

    useEffect(() => {
        if (!filterDialogOpen) return;
        const handleOutsideFilter = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            if (target && !target.closest("[data-filter-popover]")) {
                setFilterDialogOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideFilter);
        return () => document.removeEventListener("mousedown", handleOutsideFilter);
    }, [filterDialogOpen]);

    useEffect(() => {
        const validIds = new Set(activeTransactions.map((t) => t.id));
        setSelectedIds((prev) => {
            let changed = false;
            const next = new Set<string>();
            prev.forEach((id) => {
                if (validIds.has(id)) {
                    next.add(id);
                } else {
                    changed = true;
                }
            });
            return changed ? next : prev;
        });
    }, [activeTransactions]);

    const months = useMemo(
        () =>
            Array.from(
                new Set(activeTransactions.map((t) => t.month).filter(Boolean))
            ),
        [activeTransactions]
    );

    const accounts = useMemo(
        () =>
            Array.from(
                new Set(activeTransactions.map((t) => t.account).filter(Boolean))
            ),
        [activeTransactions]
    );

    const openFilterDialog = () => {
        setDraftMonth(selectedMonth);
        setDraftAccount(selectedAccount);
        setDraftSearch(tableSearch);
        setFilterDialogOpen((prev) => !prev);
    };

    const handleApplyOtherFilters = (e: React.FormEvent) => {
        e.preventDefault();
        setSelectedMonth(draftMonth);
        setSelectedAccount(draftAccount);
        setTableSearch(draftSearch);
        setFilterDialogOpen(false);
    };

    const handleResetOtherFilters = () => {
        setDraftMonth("all");
        setDraftAccount("all");
        setDraftSearch("");
        setSelectedMonth("all");
        setSelectedAccount("all");
        setTableSearch("");
        setFilterDialogOpen(false);
    };

    const activeOtherFilterCount = useMemo(() => {
        let count = 0;
        if (selectedMonth !== "all") count += 1;
        if (selectedAccount !== "all") count += 1;
        if (tableSearch.trim()) count += 1;
        return count;
    }, [selectedMonth, selectedAccount, tableSearch]);

    const baseFilteredTransactions = useMemo(() => {
        const q = tableSearch.toLowerCase().trim();

        return activeTransactions.filter((tx) => {
            if (selectedMonth !== "all" && tx.month !== selectedMonth) return false;
            if (selectedAccount !== "all" && tx.account !== selectedAccount)
                return false;
            if (selectedCategory !== "all" && tx.category !== selectedCategory)
                return false;

            if (q) {
                const hay =
                    `${tx.title} ${tx.subtitle} ${tx.category} ${tx.account} ${tx.type} ${tx.referenceId ?? ""} ${tx.paymentMode ?? ""} ${tx.location ?? ""} ${(tx.tags ?? []).join(" ")} ${tx.notes ?? ""}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [
        activeTransactions,
        tableSearch,
        selectedMonth,
        selectedAccount,
        selectedCategory,
    ]);

    const typeCounts = useMemo(() => {
        let expense = 0;
        let income = 0;
        for (const tx of baseFilteredTransactions) {
            if (tx.type === "income") income += 1;
            else expense += 1;
        }
        return {
            all: baseFilteredTransactions.length,
            expense,
            income,
        };
    }, [baseFilteredTransactions]);

    const filteredTransactions = useMemo(() => {
        if (typeFilter === "all") return baseFilteredTransactions;
        return baseFilteredTransactions.filter((tx) => tx.type === typeFilter);
    }, [baseFilteredTransactions, typeFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / pageSize)
    );
    const safePage = Math.min(currentPage, totalPages);

    const paginatedTransactions = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        return filteredTransactions.slice(start, start + pageSize);
    }, [filteredTransactions, safePage, pageSize]);

    const fitGridColumns = useCallback(() => {
        gridRef.current?.api?.sizeColumnsToFit();
    }, []);

    useEffect(() => {
        window.addEventListener("resize", fitGridColumns);
        return () => window.removeEventListener("resize", fitGridColumns);
    }, [fitGridColumns]);

    useEffect(() => {
        const raf = window.requestAnimationFrame(() => {
            fitGridColumns();
        });
        return () => window.cancelAnimationFrame(raf);
    }, [paginatedTransactions, safePage, typeFilter, fitGridColumns]);

    const toggleRowSelection = useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }, []);

    const allPageRowsSelected = useMemo(
        () =>
            paginatedTransactions.length > 0 &&
            paginatedTransactions.every((tx) => selectedIds.has(tx.id)),
        [paginatedTransactions, selectedIds]
    );

    const toggleSelectAllPageRows = useCallback(() => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (allPageRowsSelected) {
                paginatedTransactions.forEach((tx) => next.delete(tx.id));
            } else {
                paginatedTransactions.forEach((tx) => next.add(tx.id));
            }
            return next;
        });
    }, [allPageRowsSelected, paginatedTransactions]);

    const handleCreateTransaction = useCallback(
        async (payload: Omit<Transaction, "id">) => {
            const result = await onAddTransaction(payload);
            const created = normalizeTransaction(
                (result as RawTransaction) ?? {
                    ...payload,
                    id: String(Date.now()),
                }
            );
            setActiveTransactions((prev) => [created, ...prev]);
            setIsAddModalOpen(false);
            setCurrentPage(1);
        },
        [onAddTransaction]
    );

    const handleSaveEditedTransaction = useCallback(
        async (payload: Omit<Transaction, "id">, existing?: Transaction) => {
            if (!existing) return;
            const result = await onUpdateTransaction({
                ...existing,
                ...payload,
                id: existing.id,
            });
            const updated = normalizeTransaction(
                (result as RawTransaction) ?? {
                    ...existing,
                    ...payload,
                    id: existing.id,
                }
            );
            setActiveTransactions((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item))
            );
            setEditingTransaction(null);
        },
        [onUpdateTransaction]
    );

    const handleDeleteTransaction = useCallback(
        async (id: string) => {
            setOpenMenu(null);
            setSelectedIds((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
            setActiveTransactions((prev) => prev.filter((item) => item.id !== id));
            await onDeleteTransaction(id);
        },
        [onDeleteTransaction]
    );

    const handleBulkDelete = useCallback(async () => {
        if (selectedIds.size === 0 || bulkDeleting) return;
        setBulkDeleting(true);
        try {
            const idsToDelete = Array.from(selectedIds);
            const idSet = new Set(idsToDelete);
            setActiveTransactions((prev) =>
                prev.filter((item) => !idSet.has(item.id))
            );
            for (const id of idsToDelete) {
                await onDeleteTransaction(id);
            }
            setSelectedIds(new Set());
        } finally {
            setBulkDeleting(false);
        }
    }, [selectedIds, bulkDeleting, onDeleteTransaction]);

    const { totalIncome, totalExpenses, netSavings } = useMemo(() => {
        const income = activeTransactions
            .filter((t) => t.amount > 0)
            .reduce((acc, t) => acc + t.amount, 0);
        const expenses = activeTransactions
            .filter((t) => t.amount < 0)
            .reduce((acc, t) => acc + Math.abs(t.amount), 0);
        const savings = income - expenses;

        return {
            totalIncome: income,
            totalExpenses: expenses,
            netSavings: savings,
        };
    }, [activeTransactions]);

    const columnDefs = useMemo<ColDef<Transaction>[]>(
        () => [
            {
                headerName: "",
                colId: "select",
                width: 46,
                minWidth: 46,
                maxWidth: 46,
                sortable: false,
                resizable: false,
                suppressMovable: true,
                headerClass: HEADER_BASE_CLASS,
                cellStyle: {
                    paddingLeft: "16px",
                    paddingRight: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                },
                headerStyle: {
                    paddingLeft: "16px",
                    paddingRight: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                },
                headerComponent: () => (
                    <input
                        type="checkbox"
                        aria-label="Select all transactions on page"
                        checked={allPageRowsSelected}
                        onChange={toggleSelectAllPageRows}
                        className={CHECKBOX_BASE_CLASS}
                    />
                ),
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const checked = selectedIds.has(tx.id);
                    return (
                        <div
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            className="flex h-full items-center"
                        >
                            <input
                                type="checkbox"
                                aria-label={`Select ${tx.title}`}
                                checked={checked}
                                onChange={() => toggleRowSelection(tx.id)}
                                className={CHECKBOX_BASE_CLASS}
                            />
                        </div>
                    );
                },
            },
            {
                headerName: "TRANSACTION",
                field: "title",
                flex: 1.55,
                minWidth: 210,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const meta = CATEGORY_META[tx.category] ?? CATEGORY_META.Shopping;
                    return (
                        <div className="flex h-full items-center gap-3 py-1">
                            <span
                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm ${meta.iconBox}`}
                            >
                                {meta.icon}
                            </span>
                            <div className="min-w-0 leading-tight">
                                <div className="truncate text-[13px] font-semibold text-stone-900">
                                    {tx.title}
                                </div>
                                <div className="mt-0.5 truncate text-[11.5px] text-stone-500">
                                    {tx.subtitle}
                                </div>
                            </div>
                        </div>
                    );
                },
            },
            {
                headerName: "CATEGORY",
                field: "category",
                flex: 1.05,
                minWidth: 145,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const meta = CATEGORY_META[tx.category] ?? CATEGORY_META.Shopping;
                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${meta.badge}`}
                            >
                                <span className="text-[11px] leading-none">{meta.icon}</span>
                                <span>{tx.category}</span>
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "ACCOUNT",
                field: "account",
                flex: 0.95,
                minWidth: 125,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => (
                    <div className="flex h-full items-center text-[12.5px] font-normal text-stone-700">
                        {params.data?.account}
                    </div>
                ),
            },
            {
                headerName: "DATE & TIME",
                field: "date",
                flex: 1.15,
                minWidth: 145,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    return (
                        <div className="flex h-full flex-col justify-center leading-tight">
                            <span className="text-[12.5px] font-medium text-stone-800">
                                {tx.date}
                            </span>
                            <span className="mt-0.5 text-[11px] text-stone-400">
                                {tx.time}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "AMOUNT",
                field: "amount",
                flex: 0.95,
                minWidth: 120,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const isIncome = tx.amount > 0;
                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`text-[13px] font-semibold tabular-nums ${isIncome ? "text-[#16A34A]" : "text-stone-900"
                                    }`}
                            >
                                {isIncome
                                    ? `+${formatSpacedINR(tx.amount)}`
                                    : `-${formatSpacedINR(tx.amount)}`}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "",
                colId: "actions",
                width: 48,
                minWidth: 48,
                maxWidth: 48,
                sortable: false,
                resizable: false,
                suppressMovable: true,
                headerClass: HEADER_BASE_CLASS,
                cellStyle: {
                    paddingLeft: "4px",
                    paddingRight: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                },
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const isOpen = openMenu?.id === tx.id;
                    return (
                        <div
                            data-row-menu
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            className="relative flex h-full items-center justify-center"
                        >
                            <button
                                type="button"
                                aria-label={`Actions for ${tx.title}`}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const rect = (
                                        e.currentTarget as HTMLElement
                                    ).getBoundingClientRect();
                                    setOpenMenu((prev) =>
                                        prev?.id === tx.id
                                            ? null
                                            : {
                                                id: tx.id,
                                                top: rect.bottom + 4,
                                                left: rect.left - 136,
                                            }
                                    );
                                }}
                                className={`grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 ${isOpen ? "bg-stone-100 text-stone-800" : ""
                                    }`}
                            >
                                ⋮
                            </button>
                        </div>
                    );
                },
            },
        ],
        [
            allPageRowsSelected,
            toggleSelectAllPageRows,
            selectedIds,
            toggleRowSelection,
            openMenu,
        ]
    );

    const activeMenuTransaction = useMemo(
        () =>
            openMenu
                ? activeTransactions.find((t) => t.id === openMenu.id) ?? null
                : null,
        [openMenu, activeTransactions]
    );

    const onGridReady = useCallback((params: GridReadyEvent<Transaction>) => {
        params.api.sizeColumnsToFit();
    }, []);

    const onCellClicked = useCallback(
        (event: CellClickedEvent<Transaction>) => {
            const colId = event.column.getColId();
            if (colId === "select" || colId === "actions") return;
            if (!event.data) return;

            if (onSelectTransaction) {
                onSelectTransaction(event.data);
            } else {
                navigate(`/transactions/${event.data.id}`, {
                    state: { transaction: event.data },
                });
            }
        },
        [navigate, onSelectTransaction]
    );

    const pageNumbers = useMemo(() => {
        if (totalPages <= 5) {
            return Array.from({ length: totalPages }, (_, idx) => idx + 1);
        }
        if (safePage <= 3) {
            return [1, 2, 3, 4, "...", totalPages];
        }
        if (safePage >= totalPages - 2) {
            return [
                1,
                "...",
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages,
            ];
        }
        return [
            1,
            "...",
            safePage - 1,
            safePage,
            safePage + 1,
            "...",
            totalPages,
        ];
    }, [totalPages, safePage]);

    return (
        <div className="font-inter min-h-screen bg-[#FAF8F3] text-stone-900">
            <div className="mx-auto max-w-[1380px] px-5 py-6 sm:px-8 sm:py-7">
                {/* Page Header */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-[28px] font-bold tracking-[-0.025em] text-stone-900">
                            Transactions
                        </h1>
                        <p className="mt-1 text-[13.5px] text-stone-500">
                            Track every rupee flowing in and out of your accounts
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        {selectedIds.size > 0 && (
                            <button
                                type="button"
                                disabled={bulkDeleting}
                                onClick={handleBulkDelete}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 text-[13px] font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                                <TrashIcon className="h-3.5 w-3.5" />
                                <span>
                                    {bulkDeleting
                                        ? "Deleting..."
                                        : `Delete (${selectedIds.size})`}
                                </span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => setIsAddModalOpen(true)}
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-[13px] font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
                        >
                            <span className="text-[15px] leading-none font-medium">+</span>
                            <span>Add Transaction</span>
                        </button>
                    </div>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-600">
                        {error}
                    </div>
                )}

                {/* 3 Summary Cards */}
                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border border-[#EAE5DA] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] font-medium text-stone-500">
                                Total Income
                            </span>
                            <TradingUpArrowIcon className="h-[18px] w-[18px] text-[#16A34A]" />
                        </div>
                        <div className="mt-3 text-[28px] leading-none font-bold tracking-[-0.02em] text-stone-900 tabular-nums">
                            {formatSpacedINR(totalIncome)}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#EAE5DA] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] font-medium text-stone-500">
                                Total Expenses
                            </span>
                            <TradingDownArrowIcon className="h-[18px] w-[18px] text-[#EF4444]" />
                        </div>
                        <div className="mt-3 text-[28px] leading-none font-bold tracking-[-0.02em] text-stone-900 tabular-nums">
                            {formatSpacedINR(totalExpenses)}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#EAE5DA] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] font-medium text-stone-500">
                                Net Savings
                            </span>
                            <span className="text-[17px] leading-none font-semibold text-[#9A6B0A]">
                                ₹
                            </span>
                        </div>
                        <div className="mt-3 text-[28px] leading-none font-bold tracking-[-0.02em] text-stone-900 tabular-nums">
                            {netSavings < 0
                                ? `-${formatSpacedINR(netSavings)}`
                                : formatSpacedINR(netSavings)}
                        </div>
                    </div>
                </div>

                {/* Main Table Card */}
                <div className="rounded-2xl border border-[#EAE5DA] bg-white shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
                    {/* Filter Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] px-4 py-3.5 sm:px-5">
                        <div className="flex flex-wrap items-center gap-2">
                            {(
                                [
                                    { key: "all", label: "All", count: typeCounts.all },
                                    {
                                        key: "expense",
                                        label: "Expenses",
                                        count: typeCounts.expense,
                                    },
                                    {
                                        key: "income",
                                        label: "Income",
                                        count: typeCounts.income,
                                    },
                                ] as const
                            ).map((pill) => {
                                const active = typeFilter === pill.key;
                                return (
                                    <button
                                        key={pill.key}
                                        type="button"
                                        onClick={() => setTypeFilter(pill.key)}
                                        className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[12.5px] font-medium transition ${active
                                            ? "border border-[#F4E3B2] bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                            : "border border-[#EAE5DA] bg-[#FCFBF7] text-stone-600 hover:bg-[#FAF6EC]"
                                            }`}
                                    >
                                        <span>{pill.label}</span>
                                        <span
                                            className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${active
                                                ? "bg-white/80 text-[#9A6B0A]"
                                                : "bg-[#EFECE4] text-stone-600"
                                                }`}
                                        >
                                            {pill.count}
                                        </span>
                                    </button>
                                );
                            })}

                            <div className="relative">
                                <select
                                    aria-label="Filter by category"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="h-8 cursor-pointer appearance-none rounded-full border border-[#EAE5DA] bg-[#FCFBF7] pr-7 pl-3.5 text-[12.5px] font-medium text-stone-700 transition hover:bg-[#FAF6EC] focus:border-[#9A6B0A] focus:outline-none"
                                >
                                    <option value="all">All Categories</option>
                                    {ALL_CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-stone-500">
                                    ▾
                                </span>
                            </div>
                        </div>

                        {/* Right Side: Filters Popover Trigger */}
                        <div className="relative" data-filter-popover>
                            <button
                                type="button"
                                onClick={openFilterDialog}
                                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium transition ${activeOtherFilterCount > 0 || filterDialogOpen
                                    ? "border-[#F4E3B2] bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                    : "border-[#EAE5DA] bg-[#FCFBF7] text-stone-700 hover:bg-[#FAF6EC]"
                                    }`}
                            >
                                <FilterIcon className="h-3.5 w-3.5" />
                                <span>Filters</span>
                                {activeOtherFilterCount > 0 && (
                                    <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#9A6B0A] px-1 text-[10px] font-semibold text-white">
                                        {activeOtherFilterCount}
                                    </span>
                                )}
                            </button>

                            {filterDialogOpen && (
                                <form
                                    onSubmit={handleApplyOtherFilters}
                                    className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-[#EAE5DA] bg-white p-4 text-xs text-stone-900 shadow-xl"
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="text-[13px] font-semibold text-stone-900">
                                            Filter Transactions
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setFilterDialogOpen(false)}
                                            className="cursor-pointer rounded-md px-1.5 py-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                                        >
                                            ✕
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="mb-1 block font-medium text-stone-600">
                                                Search
                                            </label>
                                            <input
                                                type="text"
                                                value={draftSearch}
                                                onChange={(e) => setDraftSearch(e.target.value)}
                                                placeholder="Title, notes, account..."
                                                className="h-8 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-900 focus:border-[#9A6B0A] focus:outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block font-medium text-stone-600">
                                                Month
                                            </label>
                                            <select
                                                value={draftMonth}
                                                onChange={(e) => setDraftMonth(e.target.value)}
                                                className="h-8 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-900 focus:border-[#9A6B0A] focus:outline-none"
                                            >
                                                <option value="all">All Months</option>
                                                {months.map((m) => (
                                                    <option key={m} value={m}>
                                                        {m}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-1 block font-medium text-stone-600">
                                                Account
                                            </label>
                                            <select
                                                value={draftAccount}
                                                onChange={(e) => setDraftAccount(e.target.value)}
                                                className="h-8 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-900 focus:border-[#9A6B0A] focus:outline-none"
                                            >
                                                <option value="all">All Accounts</option>
                                                {accounts.map((acc) => (
                                                    <option key={acc} value={acc}>
                                                        {acc}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFECE4] pt-3">
                                        <button
                                            type="button"
                                            onClick={handleResetOtherFilters}
                                            className="cursor-pointer rounded-full px-3 py-1.5 font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
                                        >
                                            Reset
                                        </button>
                                        <button
                                            type="submit"
                                            className="cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 py-1.5 font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* AG Grid Table */}
                    <div className="w-full overflow-x-auto">
                        {loading ? (
                            <div className="flex h-[320px] items-center justify-center text-xs text-stone-500">
                                Loading transactions...
                            </div>
                        ) : paginatedTransactions.length === 0 ? (
                            <div className="flex h-[260px] flex-col items-center justify-center gap-2 px-4 text-center">
                                <p className="text-sm font-medium text-stone-700">
                                    No transactions found
                                </p>
                                <p className="text-xs text-stone-500">
                                    Try clearing a filter or add a new transaction.
                                </p>
                            </div>
                        ) : (
                            <div
                                className="w-full"
                                style={{ height: paginatedTransactions.length * 58 + 46 }}
                            >
                                <AgGridReact<Transaction>
                                    ref={gridRef}
                                    theme={lightGridTheme}
                                    rowData={paginatedTransactions}
                                    columnDefs={columnDefs}
                                    getRowId={(params) => params.data.id}
                                    suppressCellFocus
                                    animateRows={false}
                                    headerHeight={44}
                                    rowHeight={58}
                                    onGridReady={onGridReady}
                                    onCellClicked={onCellClicked}
                                />
                            </div>
                        )}
                    </div>

                    {/* Pagination Footer */}
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#EFECE4] px-4 py-3 text-xs text-stone-500 sm:flex-row sm:px-5">
                        <div>
                            Showing{" "}
                            <span className="font-semibold text-stone-800">
                                {filteredTransactions.length === 0
                                    ? 0
                                    : (safePage - 1) * pageSize + 1}
                            </span>{" "}
                            to{" "}
                            <span className="font-semibold text-stone-800">
                                {Math.min(safePage * pageSize, filteredTransactions.length)}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-stone-800">
                                {filteredTransactions.length}
                            </span>{" "}
                            transactions
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="h-8 cursor-pointer rounded-lg border border-[#EAE5DA] bg-white px-2.5 font-medium text-stone-700 transition hover:bg-[#FCFBF7] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Prev
                            </button>

                            {pageNumbers.map((item, idx) =>
                                item === "..." ? (
                                    <span
                                        key={`ellipsis-${idx}`}
                                        className="px-1.5 text-stone-400"
                                    >
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => setCurrentPage(Number(item))}
                                        className={`h-8 min-w-[32px] cursor-pointer rounded-lg px-2 text-xs font-semibold transition ${safePage === item
                                            ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                            : "border border-transparent text-stone-600 hover:bg-[#FCFBF7]"
                                            }`}
                                    >
                                        {item}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() =>
                                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                                }
                                className="h-8 cursor-pointer rounded-lg border border-[#EAE5DA] bg-white px-2.5 font-medium text-stone-700 transition hover:bg-[#FCFBF7] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Row Action Menu */}
            {openMenu && activeMenuTransaction && (
                <div
                    data-row-menu
                    style={{ top: openMenu.top, left: Math.max(12, openMenu.left) }}
                    className="font-inter fixed z-40 w-40 rounded-xl border border-[#EAE5DA] bg-white py-1 text-xs shadow-xl"
                >
                    <button
                        type="button"
                        onClick={() => {
                            const tx = activeMenuTransaction;
                            setOpenMenu(null);
                            if (onSelectTransaction) {
                                onSelectTransaction(tx);
                            } else {
                                navigate(`/transactions/${tx.id}`, {
                                    state: { transaction: tx },
                                });
                            }
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-stone-700 transition hover:bg-[#FCFBF7]"
                    >
                        <EyeIcon className="h-3.5 w-3.5 text-stone-500" />
                        <span>View Details</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            const tx = activeMenuTransaction;
                            setOpenMenu(null);
                            setEditingTransaction(tx);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-stone-700 transition hover:bg-[#FCFBF7]"
                    >
                        <span>✎</span>
                        <span>Edit</span>
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            void handleDeleteTransaction(activeMenuTransaction.id)
                        }
                        className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-rose-600 transition hover:bg-rose-50"
                    >
                        <TrashIcon className="h-3.5 w-3.5" />
                        <span>Delete</span>
                    </button>
                </div>
            )}

            {/* Add Modal */}
            {isAddModalOpen && (
                <TransactionFormModal
                    mode="add"
                    accounts={accounts}
                    defaultMonth={getCurrentMonthLabel()}
                    onClose={() => setIsAddModalOpen(false)}
                    onSave={handleCreateTransaction}
                />
            )}

            {/* Edit Modal */}
            {editingTransaction && (
                <TransactionFormModal
                    mode="edit"
                    initialTransaction={editingTransaction}
                    accounts={accounts}
                    defaultMonth={editingTransaction.month || getCurrentMonthLabel()}
                    onClose={() => setEditingTransaction(null)}
                    onSave={handleSaveEditedTransaction}
                />
            )}
        </div>
    );
};

export default TransactionPage;