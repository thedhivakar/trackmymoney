import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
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
    formatDisplayTime,
    parseDateToLocalDate,
    toDateInputValue,
    toTimeInputFromDisplay,
    toTimeInputValue,
} from "./transactionUtils";

export interface TransactionFormModalProps {
    mode: "add" | "edit";
    initialTransaction?: Transaction | null;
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

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const numeric = Math.abs(Number(absAmount) || 0);
        if (numeric <= 0) {
            toast.error("Enter an amount greater than zero.");
            return;
        }

        setSubmitting(true);
        try {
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
                        {mode === "add" ? "Add Transaction" : "Edit Transaction"}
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
                                onChange={(e) =>
                                    setType(e.target.value as TransactionType)
                                }
                                className={`h-9 w-full cursor-pointer rounded-xl border px-2.5 focus:outline-none ${inputClasses}`}
                            >
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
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

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className={labelClasses}>Category</label>
                            <select
                                value={category}
                                onChange={(e) =>
                                    setCategory(
                                        e.target.value as TransactionCategory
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
                        <div>
                            <label className={labelClasses}>Account</label>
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
                            <label className={labelClasses}>Date</label>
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
                            <label className={labelClasses}>Time</label>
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

export default TransactionFormModal;
