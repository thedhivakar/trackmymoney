import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Calendar,
    ChevronDown,
    Clock,
    FileText,
    Plus,
    X,
} from "lucide-react";
import { toast } from "sonner";
import type {
    Transaction,
    TransactionCategory,
    TransactionType,
} from "../../types/finance";
import {
    ALL_CATEGORIES,
    deriveMonthFromDate,
    formatDisplayDate,
    formatSpacedINR,
    parseDateToLocalDate,
    toDateInputValue,
    toTimeInputFromDisplay,
    toTimeInputValue,
} from "./transactionUtils";
import { CATEGORIES as CATEGORY_CATALOG } from "./categoryCatalog";
import LoadingSpinner from "../ui/LoadingSpinner";

export interface CustomCategoryGroup {
    id: string;
    name: string;
    icon: string;
    type: "expense" | "income" | "transfer";
    subcategories: string[];
}

export interface TransactionFormModalProps {
    mode: "add" | "edit";
    initialTransaction?: Transaction | null;
    initialType?: TransactionType;
    accounts: string[];
    transactions?: Transaction[];
    defaultMonth: string;
    onClose: () => void;
    onSave: (
        payload: Omit<Transaction, "id">,
        existing?: Transaction,
        options?: { keepOpen?: boolean }
    ) => Promise<void> | void;
}

const CUSTOM_CATEGORIES_STORAGE_KEY = "trackmymoney_custom_categories_v1";

const ICON_PICKER_OPTIONS = [
    "🏷️", "🍔", "☕", "🛒", "🚕", "⛽", "✈️", "🏠",
    "💡", "📱", "💊", "🏋️", "🎬", "🎮", "📚", "🎁",
    "🐾", "👶", "💼", "💰", "📈", "🏦", "💳", "🧾",
    "👗", "🛠️", "🌿", "🎵", "🎟️", "🍕", "🍷", "✨",
];

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
    { value: "expense", label: "Expense" },
    { value: "income", label: "Income" },
    { value: "transaction", label: "Transfer" },
];

const CATALOG_TYPE_BY_TX: Record<
    TransactionType,
    "expense" | "income" | "transfer"
> = {
    expense: "expense",
    income: "income",
    transaction: "transfer",
};

const LEGACY_CATEGORY_BY_GROUP: Record<string, TransactionCategory> = {
    "Food & Dining": "Food & Dining",
    "Health & Medical": "Health",
    "Entertainment & Leisure": "Entertainment",
    "Travel & Vacation": "Travel",
    "Shopping & Lifestyle": "Shopping",
    "Education & Career": "Learning",
    "Salary & Employment": "Income",
    "Business & Freelance": "Freelance",
};

const GROUP_NAME_BY_LEGACY: Partial<Record<TransactionCategory, string>> = {
    "Food & Dining": "Food & Dining",
    Health: "Health & Medical",
    Entertainment: "Entertainment & Leisure",
    Travel: "Travel & Vacation",
    Shopping: "Shopping & Lifestyle",
    Learning: "Education & Career",
    Income: "Salary & Employment",
    Freelance: "Business & Freelance",
    Groceries: "Food & Dining",
    "Bills & Utilities": "Housing & Utilities",
};

interface TypeMeta {
    label: string;
    activePill: string;
    badge: string;
    cta: string;
    amountAccent: string;
    ring: string;
    dot: string;
}

const TYPE_META: Record<TransactionType, TypeMeta> = {
    expense: {
        label: "Expense",
        activePill: "bg-white text-[#1C1917] shadow-sm",
        badge: "bg-[#FBEAE8] text-[#A3201A] border-[#F0C4C0]",
        cta: "bg-[#A3201A] hover:bg-[#871A15] focus-visible:ring-[#A3201A]/40",
        amountAccent: "text-[#A3201A]",
        ring: "focus-within:border-[#E08A84] focus-within:ring-4 focus-within:ring-[#A3201A]/10",
        dot: "bg-[#A3201A]",
    },
    income: {
        label: "Income",
        activePill: "bg-white text-[#1C1917] shadow-sm",
        badge: "bg-[#E4F1EA] text-[#0B4F3A] border-[#BFDCCB]",
        cta: "bg-[#0B4F3A] hover:bg-[#083D2D] focus-visible:ring-[#0B4F3A]/40",
        amountAccent: "text-[#0B4F3A]",
        ring: "focus-within:border-[#78B596] focus-within:ring-4 focus-within:ring-[#0B4F3A]/10",
        dot: "bg-[#0B4F3A]",
    },
    transaction: {
        label: "Transfer",
        activePill: "bg-white text-[#1C1917] shadow-sm",
        badge: "bg-[#FDF3D7] text-[#9A6B0A] border-[#F4E3B2]",
        cta: "bg-[#9A6B0A] hover:bg-[#825806] focus-visible:ring-[#9A6B0A]/40",
        amountAccent: "text-[#9A6B0A]",
        ring: "focus-within:border-[#D9B15F] focus-within:ring-4 focus-within:ring-[#9A6B0A]/10",
        dot: "bg-[#9A6B0A]",
    },
};

const QUICK_CHIPS = [100, 500, 1000, 2000, 5000];

const ACCOUNT_ICONS: Record<string, string> = {
    "HDFC Savings": "🏦",
    "UPI Wallet": "⚡",
    Cash: "💵",
    "Credit Card": "💳",
    "SIP Investments": "📈",
    UPI: "📱",
    "Bank Account": "🏛️",
};

const HOURS_12 = Array.from({ length: 12 }, (_, idx) =>
    String(idx + 1).padStart(2, "0")
);
const MINUTES_60 = Array.from({ length: 60 }, (_, idx) =>
    String(idx).padStart(2, "0")
);

const loadStoredCustomCategories = (): CustomCategoryGroup[] => {
    try {
        const raw = window.localStorage.getItem(CUSTOM_CATEGORIES_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? (parsed as CustomCategoryGroup[]) : [];
    } catch {
        return [];
    }
};

const parseTo12HourParts = (
    timeStr?: string
): { hour12: string; minute: string; period: "AM" | "PM" } => {
    const trimmed = timeStr?.trim() ?? "";

    const amPmMatch = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i.exec(trimmed);
    if (amPmMatch) {
        const h = Number(amPmMatch[1]);
        const m = Number(amPmMatch[2]);
        const normalizedHour = h >= 1 && h <= 12 ? h : 12;
        const normalizedMin = m >= 0 && m <= 59 ? m : 0;
        return {
            hour12: String(normalizedHour).padStart(2, "0"),
            minute: String(normalizedMin).padStart(2, "0"),
            period: amPmMatch[3].toUpperCase() === "PM" ? "PM" : "AM",
        };
    }

    const twentyFourMatch = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(trimmed);
    if (twentyFourMatch) {
        const h24 = Number(twentyFourMatch[1]);
        const m = Number(twentyFourMatch[2]);
        const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return {
            hour12: String(h12).padStart(2, "0"),
            minute: String(m >= 0 && m <= 59 ? m : 0).padStart(2, "0"),
            period,
        };
    }

    const now = new Date();
    const h24 = now.getHours();
    const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return {
        hour12: String(h12).padStart(2, "0"),
        minute: String(now.getMinutes()).padStart(2, "0"),
        period,
    };
};

const formatShortAmPmTime = (
    hour12: string,
    minute: string,
    period: "AM" | "PM"
): string => `${hour12.padStart(2, "0")}:${minute.padStart(2, "0")} ${period}`;

const labelClasses =
    "block text-[10.5px] font-semibold uppercase tracking-wider text-[#A8A29E]";

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
    mode,
    initialTransaction,
    initialType,
    accounts,
    transactions = [],
    defaultMonth,
    onClose,
    onSave,
}) => {
    const initialTypeValue =
        initialTransaction?.type ?? initialType ?? "expense";

    const [customCategories, setCustomCategories] = useState<
        CustomCategoryGroup[]
    >(() => loadStoredCustomCategories());
    const [creatingCategory, setCreatingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [newCategoryIcon, setNewCategoryIcon] = useState("");
    const [iconPickerOpen, setIconPickerOpen] = useState(false);
    const [newCategorySubcategory, setNewCategorySubcategory] = useState("");

    const resolveInitialCategoryGroup = (): string => {
        const catalogType = CATALOG_TYPE_BY_TX[initialTypeValue];
        const groups = [
            ...CATEGORY_CATALOG.filter((c) => c.type === catalogType),
            ...customCategories.filter((c) => c.type === catalogType),
        ];
        const byLegacy = initialTransaction?.category
            ? GROUP_NAME_BY_LEGACY[initialTransaction.category]
            : undefined;
        if (byLegacy && groups.some((g) => g.name === byLegacy)) return byLegacy;
        if (
            initialTransaction?.category &&
            groups.some((g) => g.name === initialTransaction.category)
        ) {
            return initialTransaction.category;
        }
        return groups[0]?.name ?? "Food & Dining";
    };

    const initialCategoryGroup = resolveInitialCategoryGroup();
    const initialCatalogGroup = [
        ...CATEGORY_CATALOG,
        ...customCategories,
    ].find(
        (c) =>
            c.type === CATALOG_TYPE_BY_TX[initialTypeValue] &&
            c.name === initialCategoryGroup
    );
    const initialSubtitle =
        initialTransaction?.subtitle?.trim() ||
        initialCatalogGroup?.subcategories[0] ||
        "";

    const [title, setTitle] = useState(initialTransaction?.title ?? "");
    const [subtitle, setSubtitle] = useState(initialSubtitle);
    const [categoryGroup, setCategoryGroup] = useState(initialCategoryGroup);
    const [category, setCategory] = useState<TransactionCategory>(
        initialTransaction?.category ?? "Food & Dining"
    );
    const [account, setAccount] = useState(
        initialTransaction?.account ?? accounts[0] ?? "UPI"
    );
    const [toAccount, setToAccount] = useState(
        initialTransaction?.toAccount ?? ""
    );
    const [type, setType] = useState<TransactionType>(initialTypeValue);
    const [absAmount, setAbsAmount] = useState(
        initialTransaction ? Math.abs(initialTransaction.amount).toString() : ""
    );
    const [notes, setNotes] = useState(initialTransaction?.notes ?? "");
    const [notesOpen, setNotesOpen] = useState(
        Boolean(initialTransaction?.notes)
    );

    const [dateInput, setDateInput] = useState(() => {
        if (mode === "add") return toDateInputValue();
        const parsed = parseDateToLocalDate(initialTransaction?.date);
        return parsed ? toDateInputValue(parsed) : toDateInputValue();
    });
    const [datePickerOpen, setDatePickerOpen] = useState(false);
    const [dateCustomized, setDateCustomized] = useState(mode === "edit");
    const datePickerRef = useRef<HTMLDivElement | null>(null);

    const initialTimeParts = parseTo12HourParts(
        mode === "add"
            ? toTimeInputValue()
            : toTimeInputFromDisplay(initialTransaction?.time)
    );
    const [hour12, setHour12] = useState(initialTimeParts.hour12);
    const [minute, setMinute] = useState(initialTimeParts.minute);
    const [period, setPeriod] = useState<"AM" | "PM">(initialTimeParts.period);
    const [timePickerOpen, setTimePickerOpen] = useState(false);
    const [timeCustomized, setTimeCustomized] = useState(mode === "edit");
    const timePickerRef = useRef<HTMLDivElement | null>(null);

    const [submitting, setSubmitting] = useState(false);
    const amountInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        try {
            window.localStorage.setItem(
                CUSTOM_CATEGORIES_STORAGE_KEY,
                JSON.stringify(customCategories)
            );
        } catch {
            // Ignore storage quota errors
        }
    }, [customCategories]);

    useEffect(() => {
        amountInputRef.current?.focus();
    }, []);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        if (!datePickerOpen) return;
        const handleOutside = (event: MouseEvent) => {
            if (
                datePickerRef.current &&
                !datePickerRef.current.contains(event.target as Node)
            ) {
                setDatePickerOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, [datePickerOpen]);

    useEffect(() => {
        if (!timePickerOpen) return;
        const handleOutside = (event: MouseEvent) => {
            if (
                timePickerRef.current &&
                !timePickerRef.current.contains(event.target as Node)
            ) {
                setTimePickerOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, [timePickerOpen]);

    const accountOptions = useMemo(
        () =>
            Array.from(
                new Set([
                    ...accounts,
                    "HDFC Savings",
                    "UPI Wallet",
                    "Cash",
                    "Credit Card",
                    "SIP Investments",
                    "UPI",
                    "Bank Account",
                ])
            ),
        [accounts]
    );

    const accountBalances = useMemo(() => {
        const map: Record<string, number> = {};
        for (const acc of accountOptions) map[acc] = 0;
        for (const tx of transactions) {
            const amt = Math.abs(tx.amount);
            if (tx.type === "income") {
                map[tx.account] = (map[tx.account] ?? 0) + amt;
            } else if (tx.type === "expense") {
                map[tx.account] = (map[tx.account] ?? 0) - amt;
            } else if (tx.type === "transaction") {
                map[tx.account] = (map[tx.account] ?? 0) - amt;
                if (tx.toAccount) {
                    map[tx.toAccount] = (map[tx.toAccount] ?? 0) + amt;
                }
            }
        }
        return map;
    }, [accountOptions, transactions]);

    const availableCategoryGroups = useMemo(() => {
        const catalogType = CATALOG_TYPE_BY_TX[type];
        const base = CATEGORY_CATALOG.filter((c) => c.type === catalogType);
        const custom = customCategories.filter((c) => c.type === catalogType);
        return [...base, ...custom];
    }, [type, customCategories]);

    const activeCategoryGroup =
        availableCategoryGroups.find((c) => c.name === categoryGroup) ??
        availableCategoryGroups[0];
    const subcategoryOptions = activeCategoryGroup?.subcategories ?? [];

    const prevTypeRef = useRef<TransactionType>(type);
    useEffect(() => {
        if (prevTypeRef.current === type) return;
        prevTypeRef.current = type;
        setCreatingCategory(false);
        setIconPickerOpen(false);
        const groups = [
            ...CATEGORY_CATALOG.filter((c) => c.type === CATALOG_TYPE_BY_TX[type]),
            ...customCategories.filter(
                (c) => c.type === CATALOG_TYPE_BY_TX[type]
            ),
        ];
        if (groups.length === 0) return;
        const match = groups[0];
        setCategoryGroup(match.name);
        const nextCategory = (LEGACY_CATEGORY_BY_GROUP[match.name] ??
            (ALL_CATEGORIES.includes(match.name as TransactionCategory)
                ? (match.name as TransactionCategory)
                : type === "income"
                  ? "Income"
                  : type === "transaction"
                    ? "Bills & Utilities"
                    : "Food & Dining")) as TransactionCategory;
        setCategory(nextCategory);
        setSubtitle(match.subcategories[0] ?? "");
    }, [type, customCategories]);

    const handleCategoryGroupChange = (groupName: string) => {
        const group = availableCategoryGroups.find((c) => c.name === groupName);
        if (!group) return;
        setCategoryGroup(group.name);
        const nextCategory = (LEGACY_CATEGORY_BY_GROUP[group.name] ??
            (ALL_CATEGORIES.includes(group.name as TransactionCategory)
                ? (group.name as TransactionCategory)
                : type === "income"
                  ? "Income"
                  : type === "transaction"
                    ? "Bills & Utilities"
                    : "Food & Dining")) as TransactionCategory;
        setCategory(nextCategory);
        setSubtitle(group.subcategories[0] ?? "");
    };

    const handleCreateCustomCategory = () => {
        const trimmedName = newCategoryName.trim();
        if (!trimmedName) {
            toast.error("Enter a category name.");
            return;
        }

        const catalogType = CATALOG_TYPE_BY_TX[type];
        const firstSub = newCategorySubcategory.trim() || "General";
        const chosenIcon = newCategoryIcon.trim() || "🏷️";

        const existing = availableCategoryGroups.find(
            (g) => g.name.toLowerCase() === trimmedName.toLowerCase()
        );
        if (existing) {
            setCategoryGroup(existing.name);
            setSubtitle(existing.subcategories[0] ?? firstSub);
            setCreatingCategory(false);
            setIconPickerOpen(false);
            setNewCategoryName("");
            setNewCategoryIcon("");
            setNewCategorySubcategory("");
            return;
        }

        const created: CustomCategoryGroup = {
            id: `custom-${Date.now()}`,
            name: trimmedName,
            icon: chosenIcon,
            type: catalogType,
            subcategories: [firstSub],
        };

        setCustomCategories((prev) => [...prev, created]);
        setCategoryGroup(created.name);
        setSubtitle(firstSub);

        if (ALL_CATEGORIES.includes(trimmedName as TransactionCategory)) {
            setCategory(trimmedName as TransactionCategory);
        }

        setCreatingCategory(false);
        setIconPickerOpen(false);
        setNewCategoryName("");
        setNewCategoryIcon("");
        setNewCategorySubcategory("");
        toast.success(`Added "${created.name}" category`);
    };

    const handleTypeSelect = (next: TransactionType) => {
        setType(next);
        if (next === "transaction" && !toAccount) {
            const from = account.trim() || "UPI";
            const fallback = accountOptions.find(
                (option) => option.toLowerCase() !== from.toLowerCase()
            );
            if (fallback) setToAccount(fallback);
        }
    };

    const numericAmount = Math.abs(Number(absAmount) || 0);
    const currentBal = accountBalances[account] ?? 0;
    const projectedBal =
        type === "income"
            ? currentBal + numericAmount
            : currentBal - numericAmount;

    const submitTransaction = async () => {
        if (numericAmount <= 0) {
            toast.error("Enter an amount greater than zero.");
            amountInputRef.current?.focus();
            return;
        }

        if (type === "transaction") {
            const from = account.trim();
            const to = toAccount.trim();
            if (!from) {
                toast.error("Choose the source account.");
                return;
            }
            if (!to) {
                toast.error("Choose the destination account.");
                return;
            }
            if (to.toLowerCase() === from.toLowerCase()) {
                toast.error("From and To accounts must be different.");
                return;
            }
        }

        setSubmitting(true);
        try {
            const signedAmount =
                type === "expense" ? -numericAmount : numericAmount;
            const displayDate = formatDisplayDate(dateInput);
            const displayTime = formatShortAmPmTime(hour12, minute, period);
            const computedMonth = deriveMonthFromDate(
                dateInput || displayDate,
                initialTransaction?.month ?? defaultMonth
            );

            await onSave(
                {
                    ...(initialTransaction ?? {}),
                    title:
                        title.trim() ||
                        (type === "transaction"
                            ? `Transfer to ${toAccount}`
                            : "Untitled Transaction"),
                    subtitle: subtitle.trim() || category,
                    category,
                    account: account.trim() || "UPI",
                    toAccount: type === "transaction" ? toAccount.trim() : "",
                    type,
                    amount: signedAmount,
                    date: displayDate,
                    time: displayTime,
                    month: computedMonth,
                    referenceId: initialTransaction?.referenceId,
                    notes: notes.trim() || undefined,
                },
                initialTransaction ?? undefined
            );
        } catch (err) {
            toast.error(
                mode === "add"
                    ? "Could not add transaction."
                    : "Could not update transaction.",
                {
                    description:
                        err instanceof Error ? err.message : "Please try again.",
                }
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await submitTransaction();
    };

    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                void submitTransaction();
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    });

    const meta = TYPE_META[type];
    const actionLabel = mode === "add" ? `Add ${meta.label}` : "Save changes";
    const formattedAmount =
        numericAmount > 0 ? numericAmount.toLocaleString("en-IN") : "";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-3 backdrop-blur-[2px] sm:p-5"
            onClick={onClose}
        >
            <div
                className="font-inter flex h-[min(90dvh,780px)] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#EAE5DA] bg-white text-[#1C1917] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="transaction-modal-title"
            >
                {/* Header */}
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EFECE4] px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                        <h2
                            id="transaction-modal-title"
                            className="text-lg font-semibold tracking-tight text-[#1C1917]"
                        >
                            {mode === "add"
                                ? `Add ${meta.label}`
                                : `Edit ${meta.label}`}
                        </h2>
                        <p className="text-xs text-[#78716C]">
                            {mode === "add"
                                ? "Record a new movement in your money."
                                : "Update the details of this transaction."}
                        </p>
                        <div
                            role="tablist"
                            aria-label="Transaction type"
                            className="mt-3 flex w-fit items-center gap-1 rounded-full border border-[#E7E5E4] bg-[#E7E5E4] p-1"
                        >
                            {TYPE_OPTIONS.map((option) => {
                                const optionMeta = TYPE_META[option.value];
                                const active = type === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => handleTypeSelect(option.value)}
                                        className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                            active
                                                ? optionMeta.activePill
                                                : "text-[#78716C] hover:text-[#1C1917]"
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Split Two-Column Form: Left stays sticky, Right scrolls */}
                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col overflow-hidden"
                >
                    <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
                        {/* Sticky Left Column */}
                        <div className="flex shrink-0 flex-col gap-5 overflow-y-auto border-b border-[#EFECE4] bg-[#FCFBF7]/70 p-5 lg:col-span-5 lg:h-full lg:overflow-hidden lg:border-r lg:border-b-0 sm:p-6">
                            <div
                                className={`rounded-2xl border border-[#EAE5DA] bg-white p-4 transition ${meta.ring}`}
                            >
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor="tx-amount"
                                        className={labelClasses}
                                    >
                                        Amount
                                    </label>
                                    <div className="flex items-center gap-2">
                                        {numericAmount > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setAbsAmount("")}
                                                className="cursor-pointer text-[11px] font-medium text-[#78716C] hover:text-[#1C1917]"
                                            >
                                                Clear
                                            </button>
                                        )}
                                        <span
                                            className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${meta.badge}`}
                                        >
                                            {meta.label}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-2 flex items-baseline gap-2">
                                    <span
                                        className={`text-2xl font-bold ${meta.amountAccent}`}
                                    >
                                        ₹
                                    </span>
                                    <input
                                        ref={amountInputRef}
                                        id="tx-amount"
                                        type="text"
                                        inputMode="decimal"
                                        value={formattedAmount}
                                        onChange={(e) =>
                                            setAbsAmount(
                                                e.target.value.replace(
                                                    /[^0-9.]/g,
                                                    ""
                                                )
                                            )
                                        }
                                        placeholder="0"
                                        required
                                        className="w-full bg-transparent text-4xl font-extrabold tracking-tight tabular-nums text-[#1C1917] outline-none placeholder:text-[#D6D0C4]"
                                    />
                                </div>

                                <div className="mt-3.5 flex flex-wrap gap-1.5">
                                    {QUICK_CHIPS.map((chip) => (
                                        <button
                                            key={chip}
                                            type="button"
                                            onClick={() =>
                                                setAbsAmount(
                                                    String(numericAmount + chip)
                                                )
                                            }
                                            className="cursor-pointer rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-1 text-[11px] font-semibold text-[#57534E] transition hover:border-[#D9D2C4] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                                        >
                                            +₹{chip.toLocaleString("en-IN")}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Projected Balance Card */}
                            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4">
                                <div className="flex items-center justify-between">
                                    <span className={labelClasses}>
                                        Projected Balance
                                    </span>
                                    <span className="text-xs font-semibold text-[#57534E]">
                                        {account}
                                    </span>
                                </div>
                                <div className="mt-1.5 flex items-center gap-2 text-base font-bold tabular-nums">
                                    <span className="text-[#1C1917]">
                                        {formatSpacedINR(currentBal)}
                                    </span>
                                    <span className="text-[#A8A29E]">→</span>
                                    <span
                                        className={
                                            projectedBal < 0
                                                ? "text-[#A3201A]"
                                                : "text-[#0B4F3A]"
                                        }
                                    >
                                        {formatSpacedINR(projectedBal)}
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-[#78716C]">
                                    {type === "income" ? "+" : "-"}
                                    {formatSpacedINR(numericAmount)}{" "}
                                    {type === "income"
                                        ? "added to"
                                        : "deducted from"}{" "}
                                    {account}
                                </p>
                            </div>

                            {/* Title */}
                            <div className="space-y-2">
                                <label htmlFor="tx-title" className={labelClasses}>
                                    Title / Merchant
                                </label>
                                <input
                                    id="tx-title"
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={
                                        type === "transaction"
                                            ? "e.g., Savings transfer"
                                            : "e.g., Pharmacy, Coffee, Groceries"
                                    }
                                    required
                                    className="h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3.5 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60"
                                />
                            </div>
                        </div>

                        {/* Independently Scrollable Right Column */}
                        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto p-5 lg:col-span-7 lg:h-full sm:p-6">
                            {/* Category Grid + New Category Slot */}
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <span className={labelClasses}>Category</span>
                                    <span className="text-xs font-semibold text-[#57534E]">
                                        {activeCategoryGroup?.name}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {availableCategoryGroups.map((group) => {
                                        const selected =
                                            activeCategoryGroup?.id === group.id;
                                        return (
                                            <button
                                                key={group.id}
                                                type="button"
                                                onClick={() =>
                                                    handleCategoryGroupChange(
                                                        group.name
                                                    )
                                                }
                                                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2.5 py-2.5 text-center text-[11px] font-semibold transition ${
                                                    selected
                                                        ? "border-[#9A6B0A] bg-[#FDF3D7]/70 text-[#1C1917] ring-2 ring-[#F4E3B2]"
                                                        : "border-[#EAE5DA] bg-white text-[#57534E] hover:border-[#D9D2C4] hover:bg-[#FCFBF7]"
                                                }`}
                                            >
                                                <span className="text-base">
                                                    {group.icon}
                                                </span>
                                                <span className="line-clamp-1">
                                                    {group.name}
                                                </span>
                                            </button>
                                        );
                                    })}

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCreatingCategory((prev) => {
                                                const next = !prev;
                                                if (!next) setIconPickerOpen(false);
                                                return next;
                                            });
                                        }}
                                        aria-expanded={creatingCategory}
                                        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed px-2.5 py-2.5 text-center text-[11px] font-semibold transition ${
                                            creatingCategory
                                                ? "border-[#9A6B0A] bg-[#FDF3D7]/60 text-[#9A6B0A]"
                                                : "border-[#D6D0C4] bg-[#FCFBF7] text-[#57534E] hover:border-[#9A6B0A] hover:bg-[#FDF3D7]/40 hover:text-[#1C1917]"
                                        }`}
                                    >
                                        <Plus className="h-4 w-4" />
                                        <span>New category</span>
                                    </button>
                                </div>

                                {creatingCategory && (
                                    <div className="space-y-2.5 rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7] p-3">
                                        <div className="relative grid grid-cols-[64px_1fr] gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIconPickerOpen((p) => !p)
                                                }
                                                aria-label="Pick category icon"
                                                className="flex h-9 cursor-pointer items-center justify-center rounded-xl border border-dashed border-[#C9C2B4] bg-white text-base transition hover:border-[#9A6B0A]"
                                            >
                                                {newCategoryIcon || (
                                                    <span className="text-[10px] font-medium text-[#A8A29E]">
                                                        Icon
                                                    </span>
                                                )}
                                            </button>
                                            <input
                                                type="text"
                                                value={newCategoryName}
                                                onChange={(e) =>
                                                    setNewCategoryName(
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Category name (e.g., Pets, Subscriptions)"
                                                className="h-9 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] outline-none focus:border-[#9A6B0A]"
                                            />

                                            {iconPickerOpen && (
                                                <div className="absolute top-11 left-0 z-30 w-64 rounded-2xl border border-[#EAE5DA] bg-white p-2.5 shadow-xl">
                                                    <div className="mb-1.5 flex items-center justify-between px-1">
                                                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A8A29E]">
                                                            Choose an icon
                                                        </span>
                                                        {newCategoryIcon && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setNewCategoryIcon(
                                                                        ""
                                                                    )
                                                                }
                                                                className="cursor-pointer text-[10px] font-medium text-[#78716C] hover:text-[#1C1917]"
                                                            >
                                                                Clear
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="grid grid-cols-8 gap-1">
                                                        {ICON_PICKER_OPTIONS.map(
                                                            (emoji) => (
                                                                <button
                                                                    key={emoji}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setNewCategoryIcon(
                                                                            emoji
                                                                        );
                                                                        setIconPickerOpen(
                                                                            false
                                                                        );
                                                                    }}
                                                                    className={`grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-sm transition hover:bg-[#FDF3D7] ${
                                                                        newCategoryIcon ===
                                                                        emoji
                                                                            ? "bg-[#FDF3D7] ring-1 ring-[#9A6B0A]"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    {emoji}
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-2 sm:flex-row">
                                            <input
                                                type="text"
                                                value={newCategorySubcategory}
                                                onChange={(e) =>
                                                    setNewCategorySubcategory(
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="First subcategory (optional, defaults to General)"
                                                className="h-9 flex-1 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] outline-none focus:border-[#9A6B0A]"
                                            />
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setCreatingCategory(false);
                                                        setIconPickerOpen(false);
                                                    }}
                                                    className="h-9 cursor-pointer rounded-xl px-3 text-xs font-medium text-[#78716C] hover:bg-[#EFECE4]"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={
                                                        handleCreateCustomCategory
                                                    }
                                                    className="h-9 cursor-pointer rounded-xl bg-[#1C1917] px-3.5 text-xs font-semibold text-white hover:bg-[#332E2B]"
                                                >
                                                    Create
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {subcategoryOptions.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {subcategoryOptions.map((item) => {
                                            const active = subtitle === item;
                                            return (
                                                <button
                                                    key={item}
                                                    type="button"
                                                    onClick={() => setSubtitle(item)}
                                                   className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
    active
        ? "border border-[#D6D0C4] bg-[#F5F2EB] text-[#1C1917] shadow-2xs"
        : "border border-[#EAE5DA] bg-white text-[#78716C] hover:border-[#D9D2C4] hover:bg-[#FCFBF7] hover:text-[#1C1917]"
}`}
                                                >
                                                    {item}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Account Selector Cards */}
                            <div className="space-y-2.5">
                                <span className={labelClasses}>
                                    {type === "transaction"
                                        ? "From Account"
                                        : "Account"}
                                </span>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {accountOptions.slice(0, 6).map((acc) => {
                                        const active = account === acc;
                                        const bal = accountBalances[acc] ?? 0;
                                        return (
                                            <button
                                                key={acc}
                                                type="button"
                                                onClick={() => setAccount(acc)}
                                                className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition ${
                                                    active
                                                        ? "border-[#9A6B0A] bg-[#FDF3D7]/60 ring-2 ring-[#F4E3B2]"
                                                        : "border-[#EAE5DA] bg-white hover:border-[#D9D2C4] hover:bg-[#FCFBF7]"
                                                }`}
                                            >
                                                <span className="text-xs font-bold text-[#1C1917]">
                                                    {ACCOUNT_ICONS[acc] ?? "💳"}{" "}
                                                    {acc}
                                                </span>
                                                <span
                                                    className={`mt-1 text-[11px] font-medium tabular-nums ${
                                                        bal < 0
                                                            ? "text-[#A3201A]"
                                                            : "text-[#78716C]"
                                                    }`}
                                                >
                                                    {formatSpacedINR(bal)}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {type === "transaction" && (
                                    <div className="space-y-2 pt-2">
                                        <span className={labelClasses}>
                                            To Account
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {accountOptions
                                                .filter((a) => a !== account)
                                                .map((acc) => (
                                                    <button
                                                        key={acc}
                                                        type="button"
                                                        onClick={() =>
                                                            setToAccount(acc)
                                                        }
                                                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                                                            toAccount === acc
                                                                ? "border-[#9A6B0A] bg-[#9A6B0A] text-white"
                                                                : "border-[#EAE5DA] bg-white text-[#57534E] hover:bg-[#FCFBF7]"
                                                        }`}
                                                    >
                                                        {acc}
                                                    </button>
                                                ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Date & 12-Hour Time Pickers */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <span className={labelClasses}>Date</span>
                                    <div
                                        ref={datePickerRef}
                                        className="relative mt-1.5"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDatePickerOpen((prev) => !prev)
                                            }
                                            className={`flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border px-3 text-left text-xs transition ${
                                                datePickerOpen || dateCustomized
                                                    ? "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                                    : "border-[#EAE5DA] bg-white text-[#57534E] hover:bg-[#FCFBF7]"
                                            }`}
                                        >
                                            <Calendar className="h-4 w-4 shrink-0" />
                                            <span className="truncate font-medium">
                                                {formatDisplayDate(dateInput)}
                                            </span>
                                        </button>

                                        {datePickerOpen && (
                                            <div className="absolute bottom-full left-0 z-30 mb-2 w-56 rounded-2xl border border-[#EAE5DA] bg-white p-3 shadow-xl">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span className={labelClasses}>
                                                        Pick date
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setDateInput(
                                                                toDateInputValue()
                                                            );
                                                            setDateCustomized(
                                                                true
                                                            );
                                                        }}
                                                        className="cursor-pointer text-[11px] font-semibold text-[#9A6B0A] hover:underline"
                                                    >
                                                        Today
                                                    </button>
                                                </div>
                                                <input
                                                    type="date"
                                                    value={dateInput}
                                                    onChange={(e) => {
                                                        setDateInput(
                                                            e.target.value
                                                        );
                                                        setDateCustomized(true);
                                                    }}
                                                    className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-[#1C1917] outline-none focus:border-[#9A6B0A]"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <span className={labelClasses}>Time</span>
                                    <div
                                        ref={timePickerRef}
                                        className="relative mt-1.5"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setTimePickerOpen((prev) => !prev)
                                            }
                                            className={`flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border px-3 text-left text-xs transition ${
                                                timePickerOpen || timeCustomized
                                                    ? "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                                    : "border-[#EAE5DA] bg-white text-[#57534E] hover:bg-[#FCFBF7]"
                                            }`}
                                        >
                                            <Clock className="h-4 w-4 shrink-0" />
                                            <span className="truncate font-medium">
                                                {formatShortAmPmTime(
                                                    hour12,
                                                    minute,
                                                    period
                                                )}
                                            </span>
                                        </button>

                                        {timePickerOpen && (
                                            <div className="absolute right-0 bottom-full z-30 mb-2 w-60 rounded-2xl border border-[#EAE5DA] bg-white p-3 shadow-xl">
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    <select
                                                        value={hour12}
                                                        onChange={(e) => {
                                                            setHour12(
                                                                e.target.value
                                                            );
                                                            setTimeCustomized(
                                                                true
                                                            );
                                                        }}
                                                        className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2 text-xs"
                                                    >
                                                        {HOURS_12.map((h) => (
                                                            <option
                                                                key={h}
                                                                value={h}
                                                            >
                                                                {h}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        value={minute}
                                                        onChange={(e) => {
                                                            setMinute(
                                                                e.target.value
                                                            );
                                                            setTimeCustomized(
                                                                true
                                                            );
                                                        }}
                                                        className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2 text-xs"
                                                    >
                                                        {MINUTES_60.map((m) => (
                                                            <option
                                                                key={m}
                                                                value={m}
                                                            >
                                                                {m}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <select
                                                        value={period}
                                                        onChange={(e) => {
                                                            setPeriod(
                                                                e.target.value as
                                                                    | "AM"
                                                                    | "PM"
                                                            );
                                                            setTimeCustomized(
                                                                true
                                                            );
                                                        }}
                                                        className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2 text-xs"
                                                    >
                                                        <option value="AM">
                                                            AM
                                                        </option>
                                                        <option value="PM">
                                                            PM
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Collapsible Notes */}
                            <div className="rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7]/60">
                                <button
                                    type="button"
                                    onClick={() => setNotesOpen((p) => !p)}
                                    className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-xs font-semibold text-[#57534E]"
                                >
                                    <span className="flex items-center gap-2">
                                        <FileText className="h-3.5 w-3.5 text-[#A8A29E]" />
                                        Notes
                                    </span>
                                    <ChevronDown
                                        className={`h-4 w-4 text-[#A8A29E] transition-transform ${
                                            notesOpen ? "rotate-180" : ""
                                        }`}
                                    />
                                </button>
                                {notesOpen && (
                                    <div className="px-4 pb-3.5">
                                        <textarea
                                            rows={2}
                                            value={notes}
                                            onChange={(e) =>
                                                setNotes(e.target.value)
                                            }
                                            placeholder="Optional note or reference..."
                                            className="w-full resize-none rounded-xl border border-[#EAE5DA] bg-white p-2.5 text-xs text-[#1C1917] outline-none focus:border-[#9A6B0A]"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sticky Footer */}
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] bg-white px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#57534E]">
                            <span
                                className={`h-2 w-2 rounded-full ${meta.dot}`}
                            />
                            <span className="font-bold tabular-nums text-[#1C1917]">
                                {formatSpacedINR(numericAmount)}
                            </span>
                            <span>{meta.label}</span>
                            <span>•</span>
                            <span>
                                {type === "transaction"
                                    ? `${account} → ${toAccount || "—"}`
                                    : activeCategoryGroup?.name}
                            </span>
                            <span>•</span>
                            <span>{account}</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={submitting}
                                className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB] disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className={`flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold text-white shadow-sm transition focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50 ${meta.cta}`}
                            >
                                {submitting ? (
                                    <>
                                        <LoadingSpinner />
                                        Saving...
                                    </>
                                ) : (
                                    <span>{actionLabel}</span>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};
