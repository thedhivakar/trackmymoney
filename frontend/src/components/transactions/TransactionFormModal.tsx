import React, { useEffect, useRef, useState } from "react";
import {
    ArrowDownRight,
    ArrowLeftRight,
    ArrowUpRight,
    Calendar,
    Clock,
    X,
    type LucideIcon,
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
    parseDateToLocalDate,
    toDateInputValue,
    toTimeInputFromDisplay,
    toTimeInputValue,
} from "./transactionUtils";
import { CATEGORIES as CATEGORY_CATALOG } from "./categoryCatalog";
import LoadingSpinner from "../ui/LoadingSpinner";

export interface TransactionFormModalProps {
    mode: "add" | "edit";
    initialTransaction?: Transaction | null;
    initialType?: TransactionType;
    accounts: string[];
    defaultMonth: string;
    onClose: () => void;
    onSave: (
        payload: Omit<Transaction, "id">,
        existing?: Transaction
    ) => Promise<void> | void;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
    { value: "expense", label: "Expense" },
    { value: "income", label: "Income" },
    { value: "transaction", label: "Transfer" },
];

const CATALOG_TYPE_BY_TX: Record<TransactionType, "expense" | "income" | "transfer"> = {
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
    icon: LucideIcon;
    activeCard: string;
    iconBox: string;
    amountBadge: string;
    saveButton: string;
}

const TYPE_META: Record<TransactionType, TypeMeta> = {
    expense: {
        label: "Expense",
        icon: ArrowDownRight,
        activeCard: "border-[#F0C4C0] bg-[#FBEAE8] text-[#A3201A]",
        iconBox: "bg-[#FBEAE8] text-[#A3201A]",
        amountBadge: "bg-[#FBEAE8] text-[#A3201A]",
        saveButton: "bg-[#A3201A] hover:bg-[#871A15]",
    },
    income: {
        label: "Income",
        icon: ArrowUpRight,
        activeCard: "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]",
        iconBox: "bg-[#E4F1EA] text-[#0B4F3A]",
        amountBadge: "bg-[#E4F1EA] text-[#0B4F3A]",
        saveButton: "bg-[#0B4F3A] hover:bg-[#083D2D]",
    },
    transaction: {
        label: "Transfer",
        icon: ArrowLeftRight,
        activeCard: "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]",
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        amountBadge: "bg-[#FDF3D7] text-[#9A6B0A]",
        saveButton: "bg-[#9A6B0A] hover:bg-[#825806]",
    },
};

const HOURS_12 = Array.from({ length: 12 }, (_, idx) =>
    String(idx + 1).padStart(2, "0")
);
const MINUTES_60 = Array.from({ length: 60 }, (_, idx) =>
    String(idx).padStart(2, "0")
);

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

const AccountToolbar: React.FC<{
    label: string;
    options: string[];
    selectedValue: string;
    onChange: (value: string) => void;
}> = ({ label, options, selectedValue, onChange }) => (
    <div>
        <span className={labelClasses}>{label}</span>
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-[#EAE5DA] bg-white p-1">
            {options.map((acc) => {
                const active = selectedValue === acc;
                return (
                    <button
                        key={acc}
                        type="button"
                        onClick={() => onChange(acc)}
                        className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${
                            active
                                ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A] shadow-2xs"
                                : "text-[#78716C] hover:bg-[#FCFBF7] hover:text-[#1C1917]"
                        }`}
                    >
                        {acc}
                    </button>
                );
            })}
        </div>
    </div>
);

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
    mode,
    initialTransaction,
    initialType,
    accounts,
    defaultMonth,
    onClose,
    onSave,
}) => {
    const initialTypeValue = initialTransaction?.type ?? initialType ?? "expense";

    const resolveInitialCategoryGroup = (): string => {
        const catalogType = CATALOG_TYPE_BY_TX[initialTypeValue];
        const groups = CATEGORY_CATALOG.filter((c) => c.type === catalogType);
        const byLegacy = initialTransaction?.category
            ? GROUP_NAME_BY_LEGACY[initialTransaction.category]
            : undefined;
        if (byLegacy && groups.some((g) => g.name === byLegacy)) return byLegacy;
        return groups[0]?.name ?? "Food & Dining";
    };

    const initialCategoryGroup = resolveInitialCategoryGroup();
    const initialCatalogGroup = CATEGORY_CATALOG.find(
        (c) => c.type === CATALOG_TYPE_BY_TX[initialTypeValue] && c.name === initialCategoryGroup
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

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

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

    const accountOptions = Array.from(
        new Set([
            ...accounts,
            "UPI",
            "Bank Account",
            "Credit Card",
            "Cash",
        ])
    );

    const availableCategoryGroups = CATEGORY_CATALOG.filter(
        (c) => c.type === CATALOG_TYPE_BY_TX[type]
    );
    const activeCategoryGroup =
        availableCategoryGroups.find((c) => c.name === categoryGroup) ??
        availableCategoryGroups[0];
    const subcategoryOptions = activeCategoryGroup?.subcategories ?? [];

    const prevTypeRef = useRef<TransactionType>(type);
    useEffect(() => {
        if (prevTypeRef.current === type) return;
        prevTypeRef.current = type;
        const groups = CATEGORY_CATALOG.filter((c) => c.type === CATALOG_TYPE_BY_TX[type]);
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
    }, [type]);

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const numeric = Math.abs(Number(absAmount) || 0);
        if (numeric <= 0) {
            toast.error("Enter an amount greater than zero.");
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
            const signedAmount = type === "expense" ? -numeric : numeric;
            const displayDate = formatDisplayDate(dateInput);
            const displayTime = formatShortAmPmTime(hour12, minute, period);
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
                    toAccount:
                        type === "transaction" ? toAccount.trim() : "",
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
            toast.error(
                mode === "add"
                    ? "Could not add transaction."
                    : "Could not update transaction.",
                {
                    description:
                        err instanceof Error
                            ? err.message
                            : "Please try again.",
                }
            );
        } finally {
            setSubmitting(false);
        }
    };

    const meta = TYPE_META[type];
    const TypeIcon = meta.icon;
    const actionLabel = mode === "add" ? `Add ${meta.label}` : "Save changes";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-3 backdrop-blur-[2px] sm:p-4"
            onClick={onClose}
        >
            <div
                className="font-inter flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white text-[#1C1917] shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="transaction-modal-title"
            >
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EFECE4] px-4 py-3.5 sm:px-5 sm:py-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                        >
                            <TypeIcon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <h2
                                id="transaction-modal-title"
                                className="truncate text-sm font-semibold text-[#1C1917]"
                            >
                                {mode === "add"
                                    ? `Add ${meta.label}`
                                    : `Edit ${meta.label}`}
                            </h2>
                            <p className="mt-0.5 truncate text-[11px] text-[#78716C]">
                                {mode === "add"
                                    ? "Record a new movement in your money."
                                    : "Update the details of this transaction."}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
                        <div
                            role="tablist"
                            aria-label="Transaction type"
                            className="grid grid-cols-3 gap-2"
                        >
                            {TYPE_OPTIONS.map((option) => {
                                const optionMeta = TYPE_META[option.value];
                                const OptionIcon = optionMeta.icon;
                                const active = type === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() =>
                                            handleTypeSelect(option.value)
                                        }
                                        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold transition ${
                                            active
                                                ? optionMeta.activeCard
                                                : "border-[#EAE5DA] bg-white text-[#78716C] hover:border-[#D9D2C4] hover:bg-[#FCFBF7] hover:text-[#1C1917]"
                                        }`}
                                    >
                                        <OptionIcon className="h-4 w-4" />
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7] px-3.5 py-3">
                            <div className="flex items-center justify-between">
                                <label
                                    htmlFor="tx-amount"
                                    className="text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]"
                                >
                                    Amount
                                </label>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${meta.amountBadge}`}
                                >
                                    {meta.label}
                                </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                                <span className="text-lg font-semibold text-[#9A6B0A]">
                                    ₹
                                </span>
                                <input
                                    id="tx-amount"
                                    type="number"
                                    inputMode="decimal"
                                    min={0}
                                    value={absAmount}
                                    onChange={(e) =>
                                        setAbsAmount(e.target.value)
                                    }
                                    placeholder="0"
                                    required
                                    className="w-full bg-transparent text-2xl font-bold tabular-nums text-[#1C1917] outline-none placeholder:text-[#C8C2B6]"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="tx-title"
                                className={labelClasses}
                            >
                                Title
                            </label>
                            <input
                                id="tx-title"
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder={type === "transaction" ? "e.g., Savings transfer" : "e.g., Pharmacy"}
                                required
                                className={inputClasses}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="tx-category-group"
                                    className={labelClasses}
                                >
                                    Category
                                </label>
                                <select
                                    id="tx-category-group"
                                    value={activeCategoryGroup?.name ?? ""}
                                    onChange={(e) => handleCategoryGroupChange(e.target.value)}
                                    className={`${inputClasses} cursor-pointer`}
                                >
                                    {availableCategoryGroups.map((group) => (
                                        <option key={group.id} value={group.name}>
                                            {group.icon} {group.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="tx-subtitle"
                                    className={labelClasses}
                                >
                                    {type === "transaction" ? "Transfer detail" : "Subcategory"}
                                </label>
                                <select
                                    id="tx-subtitle"
                                    value={subtitle}
                                    onChange={(e) => setSubtitle(e.target.value)}
                                    className={`${inputClasses} cursor-pointer`}
                                >
                                    {subcategoryOptions.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                    {subtitle && !subcategoryOptions.includes(subtitle) && (
                                        <option value={subtitle}>{subtitle}</option>
                                    )}
                                </select>
                            </div>
                        </div>

                        {type === "transaction" ? (
                            <div className="space-y-3 rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7] p-3.5">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <AccountToolbar
                                        label="From account"
                                        options={accountOptions}
                                        selectedValue={account}
                                        onChange={setAccount}
                                    />
                                    <AccountToolbar
                                        label="To account"
                                        options={accountOptions}
                                        selectedValue={toAccount}
                                        onChange={setToAccount}
                                    />
                                </div>
                                <p className="rounded-xl border border-[#F4E3B2] bg-[#FDF3D7] px-3 py-2 text-[10.5px] leading-relaxed text-[#9A6B0A]">
                                    Moves money between your own accounts.
                                    Transfers stay out of income and expense
                                    totals.
                                </p>
                            </div>
                        ) : (
                            <AccountToolbar
                                label="Account"
                                options={accountOptions}
                                selectedValue={account}
                                onChange={setAccount}
                            />
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <span className={labelClasses}>Date</span>
                                <div ref={datePickerRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDatePickerOpen((prev) => !prev)
                                        }
                                        aria-label={`Select date, currently ${formatDisplayDate(
                                            dateInput
                                        )}`}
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
                                        <div className="absolute bottom-full left-0 z-30 mb-2 w-52 rounded-2xl border border-[#EAE5DA] bg-white p-2.5 shadow-xl">
                                            <div className="mb-2 flex items-center justify-between">
                                                <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]">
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
                                                    className="cursor-pointer text-[10.5px] font-semibold text-[#9A6B0A] hover:underline"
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
                                                className="h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-[#1C1917] outline-none focus:border-[#9A6B0A]"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <span className={labelClasses}>Time</span>
                                <div ref={timePickerRef} className="relative">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setTimePickerOpen((prev) => !prev)
                                        }
                                        aria-label={`Select time, currently ${formatShortAmPmTime(
                                            hour12,
                                            minute,
                                            period
                                        )}`}
                                        className={`flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border px-3 text-left text-xs transition ${
                                            timePickerOpen || timeCustomized
                                                ? "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                                : "border-[#EAE5DA] bg-white text-[#57534E] hover:bg-[#FCFBF7]"
                                        }`}
                                    >
                                        <Clock className="h-4 w-4 shrink-0" />
                                        <span className="truncate font-medium tabular-nums">
                                            {formatShortAmPmTime(
                                                hour12,
                                                minute,
                                                period
                                            )}
                                        </span>
                                    </button>

                                    {timePickerOpen && (
                                        <div className="absolute bottom-full right-0 z-30 mb-2 w-44 rounded-2xl border border-[#EAE5DA] bg-white p-2 shadow-xl">
                                            <p className="px-1 pb-1.5 text-center text-[11px] font-semibold tabular-nums text-[#9A6B0A]">
                                                {formatShortAmPmTime(
                                                    hour12,
                                                    minute,
                                                    period
                                                )}
                                            </p>
                                            <div className="grid grid-cols-3 gap-1 text-center text-xs">
                                                <div className="max-h-40 overflow-y-auto pr-0.5">
                                                    {HOURS_12.map((h) => (
                                                        <button
                                                            key={h}
                                                            type="button"
                                                            onClick={() => {
                                                                setHour12(h);
                                                                setTimeCustomized(
                                                                    true
                                                                );
                                                            }}
                                                            className={`block w-full cursor-pointer rounded-lg py-1 tabular-nums transition ${
                                                                hour12 === h
                                                                    ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                                                    : "text-[#57534E] hover:bg-[#FAF7F0]"
                                                            }`}
                                                        >
                                                            {h}
                                                        </button>
                                                    ))}
                                                </div>
                                                <div className="max-h-40 overflow-y-auto pr-0.5">
                                                    {MINUTES_60.map((m) => (
                                                        <button
                                                            key={m}
                                                            type="button"
                                                            onClick={() => {
                                                                setMinute(m);
                                                                setTimeCustomized(
                                                                    true
                                                                );
                                                            }}
                                                            className={`block w-full cursor-pointer rounded-lg py-1 tabular-nums transition ${
                                                                minute === m
                                                                    ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                                                    : "text-[#57534E] hover:bg-[#FAF7F0]"
                                                            }`}
                                                        >
                                                            {m}
                                                        </button>
                                                    ))}
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    {(
                                                        ["AM", "PM"] as const
                                                    ).map((p) => (
                                                        <button
                                                            key={p}
                                                            type="button"
                                                            onClick={() => {
                                                                setPeriod(p);
                                                                setTimeCustomized(
                                                                    true
                                                                );
                                                                setTimePickerOpen(
                                                                    false
                                                                );
                                                            }}
                                                            className={`block w-full cursor-pointer rounded-lg py-1.5 font-semibold transition ${
                                                                period === p
                                                                    ? "bg-[#FDF3D7] text-[#9A6B0A]"
                                                                    : "text-[#57534E] hover:bg-[#FAF7F0]"
                                                            }`}
                                                        >
                                                            {p}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#EFECE4] bg-[#FCFBF7] px-4 py-3.5 sm:px-5">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="h-10 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB] disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className={`h-10 cursor-pointer rounded-xl px-5 text-xs font-semibold text-white shadow-sm transition disabled:opacity-50 ${meta.saveButton}`}
                        >
                            {submitting ? (
                                <span className="inline-flex items-center justify-center gap-2">
                                    <LoadingSpinner
                                        label=""
                                        className="gap-0"
                                        spinnerClassName="h-3.5 w-3.5 text-white"
                                    />
                                    Saving...
                                </span>
                            ) : (
                                actionLabel
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TransactionFormModal;
