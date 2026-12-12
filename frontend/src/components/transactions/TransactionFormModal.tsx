import React, { useEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";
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
    "border-[#EAE5DA] bg-[#FCFBF7] text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A]";

const labelClasses = "mb-1 block font-medium text-stone-700";

const typeNoun = (type: TransactionType): string =>
    type === "income"
        ? "Income"
        : type === "expense"
          ? "Expense"
          : "Transaction";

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

const AccountCheckboxGroup: React.FC<{
    label: string;
    options: string[];
    selectedValue: string;
    onChange: (value: string) => void;
}> = ({ label, options, selectedValue, onChange }) => (
    <div>
        <span className={labelClasses}>{label}</span>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] p-2">
            {options.map((acc) => {
                const checked = selectedValue === acc;
                return (
                    <label
                        key={acc}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                            checked
                                ? "border-[#9A6B0A] bg-[#FDF3D7] text-[#9A6B0A]"
                                : "border-[#EAE5DA] bg-white text-stone-700 hover:bg-[#FAF7F0]"
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onChange(checked ? "" : acc)}
                            className="h-3.5 w-3.5 cursor-pointer accent-[#9A6B0A]"
                        />
                        <span>{acc}</span>
                    </label>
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
    const [title, setTitle] = useState(initialTransaction?.title ?? "");
    const [subtitle, setSubtitle] = useState(initialTransaction?.subtitle ?? "");
    const [category, setCategory] = useState<TransactionCategory>(
        initialTransaction?.category ?? "Food & Dining"
    );
    const [account, setAccount] = useState(
        initialTransaction?.account ?? accounts[0] ?? "UPI"
    );
    const [toAccount, setToAccount] = useState(
        initialTransaction?.toAccount ?? ""
    );
    const [type, setType] = useState<TransactionType>(
        initialTransaction?.type ?? initialType ?? "expense"
    );
    const [absAmount, setAbsAmount] = useState(
        initialTransaction ? Math.abs(initialTransaction.amount).toString() : ""
    );
    const [dateInput, setDateInput] = useState(() => {
        if (mode === "add") return toDateInputValue();
        const parsed = parseDateToLocalDate(initialTransaction?.date);
        return parsed ? toDateInputValue(parsed) : toDateInputValue();
    });

    const initialTimeParts = parseTo12HourParts(
        mode === "add"
            ? toTimeInputValue()
            : toTimeInputFromDisplay(initialTransaction?.time)
    );
    const [hour12, setHour12] = useState(initialTimeParts.hour12);
    const [minute, setMinute] = useState(initialTimeParts.minute);
    const [period, setPeriod] = useState<"AM" | "PM">(initialTimeParts.period);
    const [timePickerOpen, setTimePickerOpen] = useState(false);
    const timePickerRef = useRef<HTMLDivElement | null>(null);

    const [submitting, setSubmitting] = useState(false);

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

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
            onClick={onClose}
        >
            <div
                className="font-inter w-full max-w-md rounded-2xl border border-[#EAE5DA] bg-white p-6 text-stone-900 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="transaction-modal-title"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2
                        id="transaction-modal-title"
                        className="text-base font-semibold"
                    >
                        {mode === "add"
                            ? `Add ${typeNoun(type)}`
                            : "Edit Transaction"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-stone-500 transition hover:bg-stone-100"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelClasses}>Title</label>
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
                            <label className={labelClasses}>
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
                            <label className={labelClasses}>Type</label>
                            <select
                                value={type}
                                onChange={(e) => {
                                    const next = e.target
                                        .value as TransactionType;
                                    setType(next);
                                    if (next === "transaction" && !toAccount) {
                                        const from =
                                            account.trim() || "UPI";
                                        const fallback = accountOptions.find(
                                            (option) =>
                                                option.toLowerCase() !==
                                                from.toLowerCase()
                                        );
                                        if (fallback) setToAccount(fallback);
                                    }
                                }}
                                className={`h-9 w-full cursor-pointer rounded-xl border px-2.5 focus:outline-none ${inputClasses}`}
                            >
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                                <option value="transaction">
                                    Transaction (transfer)
                                </option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Amount (₹)</label>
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

                    {type === "transaction" ? (
                        <div className="space-y-3">
                            <AccountCheckboxGroup
                                label="From Account"
                                options={accountOptions}
                                selectedValue={account}
                                onChange={setAccount}
                            />
                            <AccountCheckboxGroup
                                label="To Account"
                                options={accountOptions}
                                selectedValue={toAccount}
                                onChange={setToAccount}
                            />
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div>
                                <label className={labelClasses}>
                                    Category
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) =>
                                        setCategory(
                                            e.target
                                                .value as TransactionCategory
                                        )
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
                            <AccountCheckboxGroup
                                label="Account"
                                options={accountOptions}
                                selectedValue={account}
                                onChange={setAccount}
                            />
                        </div>
                    )}

                    {type === "transaction" && (
                        <p className="rounded-xl border border-[#F4E3B2] bg-[#FDF3D7] px-3 py-2 text-[11px] leading-relaxed text-[#9A6B0A]">
                            Moves money between your accounts. Transfers are
                            excluded from income and expense totals.
                        </p>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelClasses}>Date</label>
                            <input
                                type="date"
                                value={dateInput}
                                onChange={(e) => setDateInput(e.target.value)}
                                className={`h-9 w-full cursor-pointer rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                            />
                        </div>
                        <div ref={timePickerRef} className="relative">
                            <label className={labelClasses}>Time</label>
                            <button
                                type="button"
                                onClick={() =>
                                    setTimePickerOpen((prev) => !prev)
                                }
                                className={`flex h-9 w-full cursor-pointer items-center justify-between rounded-xl border px-3 text-left tabular-nums focus:outline-none ${inputClasses}`}
                            >
                                <span>
                                    {formatShortAmPmTime(
                                        hour12,
                                        minute,
                                        period
                                    )}
                                </span>
                                <Clock className="h-3.5 w-3.5 text-stone-600" />
                            </button>

                            {timePickerOpen && (
                                <div className="absolute right-0 bottom-11 z-50 w-48 rounded-2xl border border-[#EAE5DA] bg-white p-2 shadow-xl">
                                    <div className="grid grid-cols-3 gap-1 text-center text-xs">
                                        <div className="max-h-44 overflow-y-auto pr-0.5">
                                            {HOURS_12.map((h) => (
                                                <button
                                                    key={h}
                                                    type="button"
                                                    onClick={() => setHour12(h)}
                                                    className={`block w-full cursor-pointer rounded-lg py-1 tabular-nums transition ${
                                                        hour12 === h
                                                            ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                                            : "text-stone-700 hover:bg-[#FAF7F0]"
                                                    }`}
                                                >
                                                    {h}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="max-h-44 overflow-y-auto pr-0.5">
                                            {MINUTES_60.map((m) => (
                                                <button
                                                    key={m}
                                                    type="button"
                                                    onClick={() => setMinute(m)}
                                                    className={`block w-full cursor-pointer rounded-lg py-1 tabular-nums transition ${
                                                        minute === m
                                                            ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                                            : "text-stone-700 hover:bg-[#FAF7F0]"
                                                    }`}
                                                >
                                                    {m}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            {(["AM", "PM"] as const).map(
                                                (p) => (
                                                    <button
                                                        key={p}
                                                        type="button"
                                                        onClick={() => {
                                                            setPeriod(p);
                                                            setTimePickerOpen(
                                                                false
                                                            );
                                                        }}
                                                        className={`block w-full cursor-pointer rounded-lg py-1.5 font-semibold transition ${
                                                            period === p
                                                                ? "bg-[#FDF3D7] text-[#9A6B0A]"
                                                                : "text-stone-700 hover:bg-[#FAF7F0]"
                                                        }`}
                                                    >
                                                        {p}
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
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
                                    ? `Add ${typeNoun(type)}`
                                    : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TransactionFormModal;