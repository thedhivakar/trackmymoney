import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

const pad2 = (n: number): string => String(n).padStart(2, "0");

const toDateInputValue = (now: Date = new Date()): string =>
    `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;

const toTimeInputValue = (now: Date = new Date()): string =>
    `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

const parseDateToLocalDate = (dateStr?: string): Date | null => {
    const trimmed = dateStr?.trim();
    if (!trimmed) return null;

    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
        const y = Number(isoMatch[1]);
        const m = Number(isoMatch[2]) - 1;
        const d = Number(isoMatch[3]);
        const dt = new Date(y, m, d);
        if (!Number.isNaN(dt.getTime())) return dt;
    }

    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
        return new Date(parsed);
    }

    return null;
};

const formatDisplayDate = (dateStr?: string): string => {
    const dt = parseDateToLocalDate(dateStr);
    if (dt) {
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(dt);
    }
    return dateStr?.trim() || formatDisplayDate(toDateInputValue());
};

const formatDisplayTime = (timeStr?: string): string => {
    const trimmed = timeStr?.trim();
    if (!trimmed) {
        return new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        }).format(new Date());
    }

    const timeMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
    if (timeMatch) {
        const hours = Number(timeMatch[1]);
        const minutes = Number(timeMatch[2]);
        const seconds = Number(timeMatch[3] ?? 0);
        if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60 && seconds >= 0 && seconds < 60) {
            const dt = new Date();
            dt.setHours(hours, minutes, seconds, 0);
            return new Intl.DateTimeFormat("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
            }).format(dt);
        }
    }

    return trimmed;
};

const toTimeInputFromDisplay = (timeStr?: string): string => {
    const trimmed = timeStr?.trim();
    if (!trimmed) return toTimeInputValue();

    const timeMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
    if (timeMatch) {
        return `${pad2(Number(timeMatch[1]))}:${pad2(Number(timeMatch[2]))}:${pad2(Number(timeMatch[3] ?? 0))}`;
    }

    const amPmMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i.exec(trimmed);
    if (amPmMatch) {
        let hours = Number(amPmMatch[1]) % 12;
        const minutes = Number(amPmMatch[2]);
        const seconds = Number(amPmMatch[3] ?? 0);
        if (amPmMatch[4].toUpperCase() === "PM") {
            hours += 12;
        }
        return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    }

    return toTimeInputValue();
};

const parseMonthYearTimestamp = (monthLabel: string): number => {
    const parsed = Date.parse(`1 ${monthLabel}`);
    return Number.isNaN(parsed) ? 0 : parsed;
};

const deriveMonthFromDate = (
    dateStr?: string,
    fallbackMonth?: string
): string => {
    const trimmed = dateStr?.trim();
    if (trimmed) {
        const dt = parseDateToLocalDate(trimmed);
        if (dt) {
            return formatMonthKey(dt);
        }
        const yearMatch = trimmed.match(/\b(19|20)\d{2}\b/);
        if (yearMatch) {
            const baseMonth =
                fallbackMonth && !/\b(19|20)\d{2}\b/.test(fallbackMonth)
                    ? fallbackMonth
                    : fallbackMonth
                        ?.replace(/\b(19|20)\d{2}\b/, "")
                        .replace(/[,\s]+$/, "") || "January";
            return `${baseMonth}, ${yearMatch[0]}`;
        }
    }
    return fallbackMonth?.trim() || getCurrentMonthLabel();
};

const normalizeTransaction = (raw: RawTransaction): Transaction => ({
    ...raw,
    id: String(raw.id ?? raw._id ?? ""),
    month: deriveMonthFromDate(raw.date, raw.month),
});

interface OpenMenuState {
    transaction: Transaction;
    top: number;
    left: number;
}

const CheckboxBox: React.FC<{
    checked: boolean;
    ariaLabel: string;
    onChange: () => void;
}> = ({ checked, ariaLabel, onChange }) => (
    <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={ariaLabel}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onChange();
        }}
        className={`flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition ${checked
                ? "border-[#9A6B0A] bg-[#9A6B0A] text-white"
                : "border-[#C8C2B6] bg-white hover:border-[#9A6B0A]"
            }`}
    >
        {checked && (
            <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-2.5 w-2.5"
                aria-hidden="true"
            >
                <polyline points="2.2 6.2 4.8 8.8 9.8 3.2" />
            </svg>
        )}
    </button>
);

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
        const [dateInput, setDateInput] = useState(() => {
            if (mode === "add") return toDateInputValue();
            const parsed = parseDateToLocalDate(initialTransaction?.date);
            return parsed ? toDateInputValue(parsed) : toDateInputValue();
        });
        const [timeInput, setTimeInput] = useState(() => {
            if (mode === "add") return toTimeInputValue();
            return toTimeInputFromDisplay(initialTransaction?.time);
        });
        const [dateManuallyEdited, setDateManuallyEdited] = useState(
            mode === "edit"
        );
        const [timeManuallyEdited, setTimeManuallyEdited] = useState(
            mode === "edit"
        );
        const [submitting, setSubmitting] = useState(false);
        const [formError, setFormError] = useState<string | null>(null);

        useEffect(() => {
            if (mode !== "add") return;
            const interval = window.setInterval(() => {
                const now = new Date();
                if (!dateManuallyEdited) {
                    setDateInput(toDateInputValue(now));
                }
                if (!timeManuallyEdited) {
                    setTimeInput(toTimeInputValue(now));
                }
            }, 1000);
            return () => window.clearInterval(interval);
        }, [mode, dateManuallyEdited, timeManuallyEdited]);

        const inputClasses =
            "border-[#EAE5DA] bg-[#FCFBF7] text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A]";

        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            setFormError(null);
            setSubmitting(true);
            try {
                const numeric = Math.abs(Number(absAmount) || 0);
                const signedAmount = type === "expense" ? -numeric : numeric;
                const displayDate = formatDisplayDate(dateInput);
                const displayTime = formatDisplayTime(timeInput);
                const computedMonth = deriveMonthFromDate(
                    dateInput || displayDate,
                    initialTransaction?.month ?? defaultMonth
                );

                await onSave(
                    {
                        ...(initialTransaction ?? {}),
                        title: title.trim() || "Untitled Transaction",
                        subtitle: subtitle.trim() || category,
                        category,
                        account: account.trim() || "UPI",
                        type,
                        amount: signedAmount,
                        date: displayDate,
                        time: displayTime,
                        month: computedMonth,
                        referenceId: initialTransaction?.referenceId,
                        notes: initialTransaction?.notes,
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
                                    type="date"
                                    value={dateInput}
                                    onChange={(e) => {
                                        setDateManuallyEdited(true);
                                        setDateInput(e.target.value);
                                    }}
                                    className={`h-9 w-full cursor-pointer rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Time
                                </label>
                                <input
                                    type="time"
                                    step="1"
                                    value={timeInput}
                                    onChange={(e) => {
                                        setTimeManuallyEdited(true);
                                        setTimeInput(e.target.value);
                                    }}
                                    className={`h-9 w-full cursor-pointer rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                                />
                            </div>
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
            if (
                target &&
                !target.closest("[data-row-menu]") &&
                !target.closest("[data-row-menu-popup]")
            ) {
                setOpenMenu(null);
            }
        };
        const handleScrollOrResize = () => setOpenMenu(null);

        document.addEventListener("mousedown", handleOutsideClick);
        window.addEventListener("scroll", handleScrollOrResize, true);
        window.addEventListener("resize", handleScrollOrResize);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            window.removeEventListener("scroll", handleScrollOrResize, true);
            window.removeEventListener("resize", handleScrollOrResize);
        };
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
                new Set(
                    activeTransactions
                        .map((t) => deriveMonthFromDate(t.date, t.month))
                        .filter(Boolean)
                )
            ).sort(
                (a, b) =>
                    parseMonthYearTimestamp(b) - parseMonthYearTimestamp(a)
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
            const txMonth = deriveMonthFromDate(tx.date, tx.month);
            if (selectedMonth !== "all" && txMonth !== selectedMonth) return false;
            if (selectedAccount !== "all" && tx.account !== selectedAccount)
                return false;
            if (selectedCategory !== "all" && tx.category !== selectedCategory)
                return false;

            if (q) {
                const hay =
                    `${tx.title} ${tx.subtitle} ${tx.category} ${tx.account} ${tx.type} ${txMonth} ${tx.date} ${tx.referenceId ?? ""} ${tx.paymentMode ?? ""} ${tx.location ?? ""} ${(tx.tags ?? []).join(" ")} ${tx.notes ?? ""}`.toLowerCase();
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

    const toggleRowMenu = useCallback(
        (row: Transaction, buttonEl: HTMLButtonElement) => {
            const rect = buttonEl.getBoundingClientRect();
            const menuWidth = 148;
            const left = Math.max(
                12,
                Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth)
            );
            const top = Math.min(window.innerHeight - 96, rect.bottom + 4);

            setOpenMenu((prev) =>
                prev?.transaction.id === row.id
                    ? null
                    : {
                        transaction: row,
                        top,
                        left,
                    }
            );
        },
        []
    );

    const columnDefs = useMemo<ColDef<Transaction>[]>(
        () => [
            {
                colId: "select",
                headerName: "",
                field: "id",
                width: 46,
                minWidth: 46,
                maxWidth: 46,
                pinned: "left",
                sortable: false,
                filter: false,
                resizable: false,
                headerComponent: () => (
                    <div className="flex h-full w-full items-center justify-center">
                        <CheckboxBox
                            ariaLabel="Select all rows on page"
                            checked={allPageRowsSelected}
                            onChange={toggleSelectAllPageRows}
                        />
                    </div>
                ),
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const id = params.data?.id ?? "";
                    const checked = selectedIds.has(id);
                    return (
                        <div className="flex h-full w-full items-center justify-center">
                            <CheckboxBox
                                ariaLabel={`Select ${params.data?.title ?? "transaction"}`}
                                checked={checked}
                                onChange={() => id && toggleRowSelection(id)}
                            />
                        </div>
                    );
                },
            },
            {
                headerName: "DATE",
                field: "date",
                minWidth: 135,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const row = params.data;
                    if (!row) return null;
                    return (
                        <div className="flex h-full flex-col justify-center leading-snug">
                            <span className="text-[13px] font-medium text-[#1C1917]">
                                {row.date}
                            </span>
                            <span className="text-[11.5px] text-[#78716C]">
                                {row.time}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "DESCRIPTION",
                field: "title",
                minWidth: 190,
                flex: 1.5,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const row = params.data;
                    if (!row) return null;
                    return (
                        <div className="flex h-full flex-col justify-center leading-snug">
                            <span className="truncate text-[13px] font-semibold text-[#1C1917]">
                                {row.title}
                            </span>
                            <span className="truncate text-[11.5px] text-[#78716C]">
                                {row.subtitle}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "CATEGORY",
                field: "category",
                minWidth: 155,
                flex: 1.1,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const cat = params.data?.category;
                    if (!cat) return null;
                    const meta = CATEGORY_META[cat] ?? CATEGORY_META.Shopping;
                    return (
                        <div className="flex h-full items-center">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium leading-none ${meta.badge}`}
                            >
                                <span>{meta.icon}</span>
                                <span>{cat}</span>
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "ACCOUNT",
                field: "account",
                minWidth: 135,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const acc = params.data?.account;
                    if (!acc) return null;
                    return (
                        <div className="flex h-full items-center">
                            <span className="text-[13px] font-normal text-[#44403C]">
                                {acc}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "AMOUNT",
                field: "amount",
                minWidth: 135,
                flex: 1,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const row = params.data;
                    if (!row) return null;
                    const isExpense = row.amount < 0;
                    return (
                        <div className="flex h-full items-center gap-1.5">
                            {isExpense ? (
                                <TradingDownArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#C8372D]" />
                            ) : (
                                <TradingUpArrowIcon className="h-3.5 w-3.5 shrink-0 text-[#1B5E3A]" />
                            )}
                            <span
                                className={`text-[13px] font-semibold tabular-nums ${isExpense ? "text-[#C8372D]" : "text-[#1B5E3A]"
                                    }`}
                            >
                                {formatSpacedINR(row.amount)}
                            </span>
                        </div>
                    );
                },
            },
            {
                headerName: "TYPE",
                field: "type",
                minWidth: 105,
                flex: 0.8,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const t = params.data?.type;
                    if (!t) return null;
                    return (
                        <div className="flex h-full items-center">
                            <span className="inline-flex items-center rounded-full bg-[#F3F1EC] px-2.5 py-1 text-[11px] font-medium capitalize leading-none text-[#57534E]">
                                {t}
                            </span>
                        </div>
                    );
                },
            },
            {
                colId: "actions",
                headerName: "",
                width: 58,
                minWidth: 58,
                maxWidth: 58,
                pinned: "right",
                sortable: false,
                filter: false,
                resizable: false,
                cellRenderer: (params: ICellRendererParams<Transaction>) => {
                    const row = params.data;
                    if (!row) return null;
                    const isOpen = openMenu?.transaction.id === row.id;
                    return (
                        <div
                            data-row-menu
                            className="flex h-full w-full items-center justify-center"
                        >
                            <button
                                type="button"
                                aria-label="Row actions"
                                aria-expanded={isOpen}
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                }}
                                onMouseDown={(e) => {
                                    e.stopPropagation();
                                }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleRowMenu(row, e.currentTarget);
                                }}
                                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sm font-bold tracking-tight transition ${isOpen
                                        ? "bg-[#FDF3D7] text-[#9A6B0A]"
                                        : "text-[#78716C] hover:bg-[#FAF7F0] hover:text-[#1C1917]"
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
            openMenu,
            toggleRowMenu,
        ]
    );

    const defaultColDef = useMemo<ColDef<Transaction>>(
        () => ({
            sortable: true,
            resizable: true,
            suppressMovable: true,
            headerClass: HEADER_BASE_CLASS,
        }),
        []
    );

    const handleCellClicked = useCallback(
        (event: CellClickedEvent<Transaction>) => {
            const colId = event.column.getColId();
            if (colId === "select" || colId === "actions" || !event.data) return;
            onSelectTransaction?.(event.data);
            navigate(`/transactions/${event.data.id}`, {
                state: { transaction: event.data },
            });
        },
        [navigate, onSelectTransaction]
    );

    const handleGridReady = useCallback(
        (_params: GridReadyEvent<Transaction>) => {
            fitGridColumns();
        },
        [fitGridColumns]
    );

    const showingStart =
        filteredTransactions.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const showingEnd = Math.min(
        filteredTransactions.length,
        safePage * pageSize
    );

    const gridContainerHeight = Math.max(
        44,
        44 + paginatedTransactions.length * 58
    );

    return (
        <div className="font-inter space-y-5 p-6 text-stone-900 sm:p-8">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Transactions
                    </h1>
                    <p className="mt-0.5 text-xs text-[#78716C]">
                        Track your income and expenses, stay in control of your money.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {selectedIds.size > 0 && (
                        <button
                            type="button"
                            disabled={bulkDeleting}
                            onClick={() => void handleBulkDelete()}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-[#C8372D] transition hover:bg-rose-100 disabled:opacity-50"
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
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
                    >
                        <span>+</span>
                        <span>Add Transaction</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#E6F4EC] text-[#1B5E3A]">
                        <TradingUpArrowIcon className="h-5 w-5" />
                    </span>
                    <div>
                        <span className="text-xs text-[#78716C]">Total Income</span>
                        <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(totalIncome)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FCEAEA] text-[#C8372D]">
                        <TradingDownArrowIcon className="h-5 w-5" />
                    </span>
                    <div>
                        <span className="text-xs text-[#78716C]">Total Expenses</span>
                        <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(totalExpenses)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                        <TradingUpArrowIcon className="h-5 w-5" />
                    </span>
                    <div>
                        <span className="text-xs text-[#78716C]">Net Savings</span>
                        <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(netSavings)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Filter Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-full border border-[#EAE5DA] bg-white p-1 text-xs">
                    {(
                        [
                            { id: "all", label: "All", count: typeCounts.all },
                            {
                                id: "expense",
                                label: "Expense",
                                count: typeCounts.expense,
                            },
                            {
                                id: "income",
                                label: "Income",
                                count: typeCounts.income,
                            },
                        ] as const
                    ).map((tab) => {
                        const active = typeFilter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setTypeFilter(tab.id)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${active
                                        ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                        : "text-[#78716C] hover:text-[#1C1917]"
                                    }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums ${active
                                            ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                            : "bg-[#F5F2EB] text-[#78716C]"
                                        }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="relative flex flex-wrap items-center gap-2" data-filter-popover>
                    <input
                        type="text"
                        value={tableSearch}
                        onChange={(e) => setTableSearch(e.target.value)}
                        placeholder="Search transactions..."
                        className="h-9 w-48 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none sm:w-56"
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
                        onClick={openFilterDialog}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
                    >
                        <FilterIcon className="h-3.5 w-3.5 text-[#78716C]" />
                        <span>Filter</span>
                        {activeOtherFilterCount > 0 && (
                            <span className="rounded-full bg-[#FDF3D7] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">
                                {activeOtherFilterCount}
                            </span>
                        )}
                    </button>

                    {filterDialogOpen && (
                        <form
                            onSubmit={handleApplyOtherFilters}
                            className="absolute top-11 right-0 z-40 w-72 space-y-3 rounded-2xl border border-[#EAE5DA] bg-white p-4 text-xs shadow-xl"
                        >
                            <div>
                                <label className="mb-1 block font-medium text-stone-700">
                                    Month
                                </label>
                                <select
                                    value={draftMonth}
                                    onChange={(e) => setDraftMonth(e.target.value)}
                                    className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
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
                                <label className="mb-1 block font-medium text-stone-700">
                                    Account
                                </label>
                                <select
                                    value={draftAccount}
                                    onChange={(e) => setDraftAccount(e.target.value)}
                                    className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 focus:border-[#9A6B0A] focus:outline-none"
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
                                <label className="mb-1 block font-medium text-stone-700">
                                    Keyword
                                </label>
                                <input
                                    type="text"
                                    value={draftSearch}
                                    onChange={(e) => setDraftSearch(e.target.value)}
                                    placeholder="Merchant, tag, ref..."
                                    className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 focus:border-[#9A6B0A] focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <button
                                    type="button"
                                    onClick={handleResetOtherFilters}
                                    className="cursor-pointer text-xs font-medium text-[#78716C] hover:text-[#1C1917]"
                                >
                                    Reset
                                </button>
                                <button
                                    type="submit"
                                    className="h-8 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] hover:bg-[#FCEBBE]"
                                >
                                    Apply
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* AG Grid Table Card */}
            <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                {loading ? (
                    <div className="flex h-52 items-center justify-center text-xs text-[#78716C]">
                        Loading transactions...
                    </div>
                ) : paginatedTransactions.length === 0 ? (
                    <div className="flex h-44 items-center justify-center text-xs text-[#78716C]">
                        No matching transactions found.
                    </div>
                ) : (
                    <div style={{ height: `${gridContainerHeight}px` }} className="w-full">
                        <AgGridReact<Transaction>
                            ref={gridRef}
                            theme={lightGridTheme}
                            rowData={paginatedTransactions}
                            columnDefs={columnDefs}
                            defaultColDef={defaultColDef}
                            getRowId={(params) => params.data.id}
                            onGridReady={handleGridReady}
                            onCellClicked={handleCellClicked}
                            suppressCellFocus
                        />
                    </div>
                )}

                {/* Pagination Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] bg-[#FCFBF7] px-5 py-3 text-xs text-[#78716C]">
                    <div>
                        Showing{" "}
                        <span className="font-semibold text-[#1C1917]">
                            {showingStart}–{showingEnd}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-[#1C1917]">
                            {filteredTransactions.length}
                        </span>{" "}
                        transactions
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            className="h-8 w-8 cursor-pointer rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            ‹
                        </button>
                        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                            (pageNum) => (
                                <button
                                    key={pageNum}
                                    type="button"
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`h-8 w-8 cursor-pointer rounded-full text-xs font-semibold transition ${pageNum === safePage
                                            ? "bg-[#FDF3D7] text-[#9A6B0A] border border-[#F4E3B2]"
                                            : "text-[#78716C] hover:bg-[#FAF7F0]"
                                        }`}
                                >
                                    {pageNum}
                                </button>
                            )
                        )}
                        <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() =>
                                setCurrentPage((p) => Math.min(totalPages, p + 1))
                            }
                            className="h-8 w-8 cursor-pointer rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            ›
                        </button>
                    </div>
                </div>
            </div>

            {openMenu &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        data-row-menu-popup
                        style={{
                            top: `${openMenu.top}px`,
                            left: `${openMenu.left}px`,
                            width: "148px",
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="font-inter fixed z-[9999] rounded-xl border border-[#EAE5DA] bg-white py-1 text-xs shadow-xl"
                    >
                        <button
                            type="button"
                            onClick={() => {
                                const targetTx = openMenu.transaction;
                                setOpenMenu(null);
                                onSelectTransaction?.(targetTx);
                                navigate(`/transactions/${targetTx.id}`, {
                                    state: { transaction: targetTx },
                                });
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-stone-700 hover:bg-[#FAF7F0]"
                        >
                            <EyeIcon className="h-3.5 w-3.5 text-stone-500" />
                            <span>View Details</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => void handleDeleteTransaction(openMenu.transaction.id)}
                            className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-[#C8372D] hover:bg-[#FCEAEA]"
                        >
                            <TrashIcon className="h-3.5 w-3.5 text-[#C8372D]" />
                            <span>Delete</span>
                        </button>
                    </div>,
                    document.body
                )}

            {isAddModalOpen && (
                <TransactionFormModal
                    mode="add"
                    accounts={accounts}
                    defaultMonth={getCurrentMonthLabel()}
                    onClose={() => setIsAddModalOpen(false)}
                    onSave={handleCreateTransaction}
                />
            )}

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