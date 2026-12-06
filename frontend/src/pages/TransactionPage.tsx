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
    const [tableSearch, setTableSearch] = useState("");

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
            // Use this pattern inside `columnDefs` instead of `cellStyle` / `headerStyle`:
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
                headerComponent: () => (
                    <div className="flex h-full w-full items-center pl-1">
                        <input
                            type="checkbox"
                            aria-label="Select all transactions on page"
                            checked={allPageRowsSelected}
                            onChange={toggleSelectAllPageRows}
                            className={CHECKBOX_BASE_CLASS}
                        />
                    </div>
                ),
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const checked = selectedIds.has(tx.id);
                    return (
                        <div
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            className="flex h-full items-center pl-1"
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
                headerName: "Date",
                field: "date",
                flex: 1.1,
                minWidth: 145,
                sortable: true,
                cellClass: "ag-left-aligned-cell",
                headerClass: `ag-left-aligned-header ${HEADER_BASE_CLASS}`,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    return (
                        <div className="flex h-full flex-col items-start justify-center text-left leading-[1.35]">
                            <span className="text-[13px] font-medium text-[#292524]">
                                {tx.date}
                            </span>
                            <span className="mt-0.5 text-[11.5px] font-normal text-[#78716C]">
                                {tx.time}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "Description",
                field: "title",
                flex: 1.7,
                minWidth: 190,
                sortable: true,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    return (
                        <div className="flex h-full min-w-0 flex-col justify-center leading-[1.35]">
                            <div className="flex items-center gap-1.5">
                                <span className="truncate text-[13.5px] font-semibold text-[#1C1917]">
                                    {tx.title}
                                </span>
                                {tx.receiptDataUrl && (
                                    <span
                                        title="Bill attached"
                                        className="shrink-0 rounded bg-[#FDF3D7] px-1.5 py-0.5 text-[10px] font-medium text-[#9A6B0A]"
                                    >
                                        Bill
                                    </span>
                                )}
                            </div>
                            <span className="mt-0.5 truncate text-[12px] font-normal text-[#78716C]">
                                {tx.subtitle}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "Category",
                field: "category",
                flex: 1.25,
                minWidth: 160,
                sortable: true,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const meta = CATEGORY_META[tx.category] ?? CATEGORY_META.Shopping;
                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium leading-none ${meta.badge}`}
                            >
                                <span className="text-[11px]">{meta.icon}</span>
                                <span>{tx.category}</span>
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "Account",
                field: "account",
                flex: 1.1,
                minWidth: 135,
                sortable: true,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => (
                    <div className="flex h-full items-center">
                        <span className="text-[12.5px] text-stone-600">
                            {params.value}
                        </span>
                    </div>
                ),
            },
            {
                headerName: "Amount",
                field: "amount",
                flex: 1.1,
                minWidth: 135,
                sortable: true,
                cellClass: "ag-left-aligned-cell",
                headerClass: `ag-left-aligned-header ${HEADER_BASE_CLASS}`,
                cellStyle: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                },
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const isNegative = tx.amount < 0;
                    return (
                        <div className="flex h-full w-full items-center justify-start">
                            <span
                                className={`inline-flex items-center gap-1 text-[13px] font-semibold tabular-nums ${isNegative ? "text-[#C8372D]" : "text-[#1B5E3A]"
                                    }`}
                            >
                                {isNegative ? (
                                    <TradingDownArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#C8372D]" />
                                ) : (
                                    <TradingUpArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#1B5E3A]" />
                                )}
                                <span>{formatSpacedINR(tx.amount)}</span>
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "Type",
                field: "type",
                flex: 0.9,
                minWidth: 110,
                sortable: true,
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const isIncome = tx.type === "income";
                    return (
                        <div className="flex h-full items-center">
                            <span className="inline-flex items-center rounded-full bg-[#EFECE4] px-2.5 py-1 text-[11px] font-semibold leading-none text-stone-700">
                                {isIncome ? "Income" : "Expense"}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "",
                colId: "actions",
                width: 56,
                minWidth: 56,
                maxWidth: 56,
                sortable: false,
                resizable: false,
                cellClass: "ag-right-aligned-cell",
                headerClass: HEADER_BASE_CLASS,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const tx = params.data;
                    if (!tx) return null;
                    const isOpen = openMenu?.id === tx.id;
                    return (
                        <div
                            data-row-menu
                            className="relative flex h-full items-center justify-center"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                aria-label="Row actions"
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const rect = (
                                        e.currentTarget as HTMLButtonElement
                                    ).getBoundingClientRect();
                                    setOpenMenu((prev) =>
                                        prev?.id === tx.id
                                            ? null
                                            : {
                                                id: tx.id,
                                                top: rect.bottom + 6,
                                                left: rect.right - 176,
                                            }
                                    );
                                }}
                                className={`grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-xs font-bold tracking-widest transition ${isOpen
                                    ? "bg-stone-200/80 text-stone-900"
                                    : "text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                                    }`}
                            >
                                •••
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
            openMenu?.id,
        ]
    );

    const activeMenuTransaction = useMemo(
        () =>
            openMenu
                ? activeTransactions.find((t) => t.id === openMenu.id) ?? null
                : null,
        [openMenu, activeTransactions]
    );

    const handleCellClicked = useCallback(
        (event: CellClickedEvent<Transaction>) => {
            const colId = event.column.getColId();
            if (colId === "actions" || colId === "select" || !event.data) return;
            if (onSelectTransaction) {
                onSelectTransaction(event.data);
            } else {
                navigate(`/transactions/${event.data.id}`, {
                });
            }
        },
        [navigate, onSelectTransaction]
    );

    const handleGridReady = useCallback(
        (event: GridReadyEvent<Transaction>) => {
            event.api.sizeColumnsToFit();
        },
        []
    );

    const startIdx =
        filteredTransactions.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endIdx = Math.min(safePage * pageSize, filteredTransactions.length);

    return (
        <div className="font-inter mx-auto w-full max-w-[1400px] px-5 py-6 text-stone-900">
            {/* Header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                        Transactions
                    </h1>
                    <p className="mt-0.5 text-xs text-stone-500">
                        Track your income and expenses, stay in control of your money.
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    {selectedIds.size > 0 && (
                        <button
                            type="button"
                            disabled={bulkDeleting}
                            onClick={handleBulkDelete}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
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
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
                    >
                        <span>Add Transaction</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-600">
                    {error}
                </div>
            )}

            {/* Static Summary Cards */}
            <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex items-center gap-4 rounded-2xl border border-[#EAE5DA] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#E7F3EC] text-[#1B5E3A]">
                        <TradingUpArrowIcon className="h-5 w-5" />
                    </span>
                    <div>
                        <div className="text-xs font-normal text-stone-500">
                            Total Income
                        </div>
                        <div className="mt-1 text-2xl font-bold tracking-tight text-stone-900 tabular-nums">
                            ₹{formatINR(totalIncome)}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-[#EAE5DA] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#FCEAEA] text-[#C8372D]">
                        <TradingDownArrowIcon className="h-5 w-5" />
                    </span>
                    <div>
                        <div className="text-xs font-normal text-stone-500">
                            Total Expenses
                        </div>
                        <div className="mt-1 text-2xl font-bold tracking-tight text-stone-900 tabular-nums">
                            ₹{formatINR(totalExpenses)}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-[#EAE5DA] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#FDF3D7] text-[#9A6B0A]">
                        {netSavings < 0 ? (
                            <TradingDownArrowIcon className="h-5 w-5" />
                        ) : (
                            <TradingUpArrowIcon className="h-5 w-5" />
                        )}
                    </span>
                    <div>
                        <div className="text-xs font-normal text-stone-500">
                            Net Savings
                        </div>
                        <div className="mt-1 text-2xl font-bold tracking-tight text-stone-900 tabular-nums">
                            ₹{formatINR(netSavings)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div
                    role="group"
                    aria-label="Filter by transaction type"
                    className="inline-flex h-10 w-full items-center gap-1 rounded-full border border-[#EAE5DA] bg-[#FCFBF7] p-1 sm:w-auto sm:min-w-[300px]"
                >
                    {(
                        [
                            { id: "all", label: "All", count: typeCounts.all },
                            { id: "expense", label: "Expense", count: typeCounts.expense },
                            { id: "income", label: "Income", count: typeCounts.income },
                        ] as const
                    ).map((item) => {
                        const active = typeFilter === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setTypeFilter(item.id)}
                                className={`inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs whitespace-nowrap transition ${active
                                    ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A] shadow-2xs"
                                    : "font-medium text-stone-600 hover:bg-[#FAF7F0] hover:text-stone-900"
                                    }`}
                            >
                                <span>{item.label}</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${active
                                        ? "bg-[#F4E3B2]/80 text-[#9A6B0A]"
                                        : "bg-[#EFECE4] text-stone-700"
                                        }`}
                                >
                                    {item.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div
                    data-filter-popover
                    className="relative ml-auto flex items-center gap-2"
                >
                    <input
                        type="search"
                        aria-label="Search transactions"
                        value={tableSearch}
                        onChange={(e) => setTableSearch(e.target.value)}
                        placeholder="Search transactions..."
                        className="h-9 w-44 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A] focus:outline-none sm:w-56"
                    />

                    <select
                        aria-label="Filter by category"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                    >
                        <option value="all">All Categories</option>
                        {ALL_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        aria-expanded={filterDialogOpen}
                        onClick={openFilterDialog}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${filterDialogOpen || activeOtherFilterCount > 0
                            ? "border-[#9A6B0A] bg-[#FDF3D7] text-[#9A6B0A]"
                            : "border-[#EAE5DA] bg-white text-stone-700 hover:bg-[#FAF7F0]"
                            }`}
                    >
                        <FilterIcon className="h-3.5 w-3.5" />
                        <span>Filter</span>
                        {activeOtherFilterCount > 0 && (
                            <span className="rounded-full bg-[#9A6B0A] px-1.5 py-0.5 text-[10.5px] font-semibold text-white tabular-nums">
                                {activeOtherFilterCount}
                            </span>
                        )}
                    </button>

                    {filterDialogOpen && (
                        <form
                            onSubmit={handleApplyOtherFilters}
                            className="absolute top-11 right-0 z-30 w-72 rounded-2xl border border-[#EAE5DA] bg-white p-4 text-xs text-stone-900 shadow-xl"
                        >
                            <div className="mb-3 flex items-center justify-between">
                                <span className="font-semibold text-stone-900">
                                    More Filters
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
                                        Month
                                    </label>
                                    <select
                                        value={draftMonth}
                                        onChange={(e) => setDraftMonth(e.target.value)}
                                        className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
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
                                        className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
                                    >
                                        <option value="all">All Accounts</option>
                                        {accounts.map((acc) => (
                                            <option key={acc} value={acc}>
                                                {acc}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block font-medium text-stone-600">
                                        Search
                                    </label>
                                    <input
                                        type="text"
                                        value={draftSearch}
                                        onChange={(e) => setDraftSearch(e.target.value)}
                                        placeholder="Title, notes, reference..."
                                        className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A] focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#EFECE4] pt-3">
                                <button
                                    type="button"
                                    onClick={handleResetOtherFilters}
                                    className="h-8 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-600 hover:bg-stone-50"
                                >
                                    Reset
                                </button>
                                <button
                                    type="submit"
                                    className="h-8 cursor-pointer rounded-full bg-[#9A6B0A] px-4 text-xs font-semibold text-white hover:bg-[#825806]"
                                >
                                    Apply
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* AG Grid + Pagination Card */}
            <div className="w-full overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
                {loading ? (
                    <div className="py-12 text-center text-xs text-stone-500">
                        Loading transactions...
                    </div>
                ) : (
                    <div className="w-full">
                        <AgGridReact<Transaction>
                            ref={gridRef}
                            theme={lightGridTheme}
                            domLayout="autoHeight"
                            rowData={paginatedTransactions}
                            columnDefs={columnDefs}
                            getRowId={(params) => params.data.id}
                            onGridReady={handleGridReady}
                            onCellClicked={handleCellClicked}
                            suppressCellFocus
                        />
                    </div>
                )}

                {/* Pagination Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] bg-white px-5 py-3 text-xs text-stone-500">
                    <div>
                        Showing{" "}
                        <span className="font-medium text-stone-600 tabular-nums">
                            {startIdx}-{endIdx}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium text-stone-600 tabular-nums">
                            {filteredTransactions.length}
                        </span>{" "}
                        transactions
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            aria-label="Previous page"
                            disabled={safePage <= 1}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-xl text-sm text-stone-500 transition hover:bg-[#FAF7F0] hover:text-stone-800 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            ‹
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                            (pageNum) => (
                                <button
                                    key={pageNum}
                                    type="button"
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`h-8 min-w-8 cursor-pointer rounded-xl px-2.5 text-xs tabular-nums transition ${pageNum === safePage
                                        ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                        : "font-medium text-stone-600 hover:bg-[#FAF7F0] hover:text-stone-900"
                                        }`}
                                >
                                    {pageNum}
                                </button>
                            )
                        )}

                        <button
                            type="button"
                            aria-label="Next page"
                            disabled={safePage >= totalPages}
                            onClick={() =>
                                setCurrentPage((p) => Math.min(totalPages, p + 1))
                            }
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-xl text-sm text-stone-500 transition hover:bg-[#FAF7F0] hover:text-stone-800 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            ›
                        </button>
                    </div>
                </div>
            </div>

            {/* Row Action Menu */}
            {openMenu && activeMenuTransaction && (
                <div
                    data-row-menu
                    style={{ top: openMenu.top, left: openMenu.left }}
                    className="fixed z-50 w-44 rounded-2xl border border-[#EAE5DA] bg-white p-1.5 text-[13px] text-stone-800 shadow-xl"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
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
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-stone-700 transition hover:bg-[#FCFBF7] hover:text-stone-900"
                    >
                        <EyeIcon className="h-4 w-4 text-stone-500" />
                        <span>View Details</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDeleteTransaction(activeMenuTransaction.id)}
                        className="mt-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left font-medium text-[#C8372D] transition hover:bg-red-50"
                    >
                        <TrashIcon className="h-4 w-4 text-[#C8372D]" />
                        <span>Delete</span>
                    </button>
                </div>
            )}

            {/* Add Modal */}
            {isAddModalOpen && (
                <TransactionFormModal
                    mode="add"
                    accounts={accounts}
                    defaultMonth={
                        selectedMonth !== "all"
                            ? selectedMonth
                            : getCurrentMonthLabel()
                    }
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