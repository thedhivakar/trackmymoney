import React, { useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import {
    BILL_CATEGORIES,
    BILL_FREQUENCIES,
    type BillDraft,
    type BillFrequency,
    type BillItem,
    type BillKind,
} from "./billsUtils";
import { toDateInputValue } from "../transactions/transactionUtils";
import type { TransactionCategory } from "../../types/finance";

export interface AddBillFormProps {
    initialBill?: BillItem | null;
    accounts: string[];
    onSubmit: (draft: BillDraft) => boolean;
    onCancel: () => void;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

export const AddBillForm: React.FC<AddBillFormProps> = ({
    initialBill,
    accounts,
    onSubmit,
    onCancel,
}) => {
    const [title, setTitle] = useState(initialBill?.title ?? "");
    const [amount, setAmount] = useState(
        initialBill ? String(initialBill.amount) : ""
    );
    const [category, setCategory] = useState<TransactionCategory>(
        initialBill?.category ?? "Bills & Utilities"
    );
    const [account, setAccount] = useState(initialBill?.account ?? "");
    const [frequency, setFrequency] = useState<BillFrequency>(
        initialBill?.frequency ?? "monthly"
    );
    const [nextDue, setNextDue] = useState(
        initialBill?.nextDue ?? toDateInputValue()
    );
    const [kind, setKind] = useState<BillKind>(
        initialBill?.kind ?? "bill"
    );
    const [notes, setNotes] = useState(initialBill?.notes ?? "");

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const saved = onSubmit({
            title,
            amount: Number(amount),
            category,
            account,
            frequency,
            nextDue,
            kind,
            notes,
        });
        if (saved && !initialBill) setTitle("");
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="bill-title" className={labelClasses}>
                    Name
                </label>
                <input
                    id="bill-title"
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="e.g., Netflix, Rent, Electricity"
                    className={inputClasses}
                    autoFocus
                />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor="bill-amount" className={labelClasses}>
                        Amount
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                            ₹
                        </span>
                        <input
                            id="bill-amount"
                            type="number"
                            min="1"
                            step="1"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            placeholder="0"
                            className={`${inputClasses} pl-7`}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="bill-next-due" className={labelClasses}>
                        Next due
                    </label>
                    <input
                        id="bill-next-due"
                        type="date"
                        value={nextDue}
                        onChange={(event) => setNextDue(event.target.value)}
                        className={inputClasses}
                    />
                </div>

                <div>
                    <label htmlFor="bill-kind" className={labelClasses}>
                        Type
                    </label>
                    <select
                        id="bill-kind"
                        value={kind}
                        onChange={(event) =>
                            setKind(event.target.value as BillKind)
                        }
                        className={inputClasses}
                    >
                        <option value="bill">Bill</option>
                        <option value="subscription">Subscription</option>
                        <option value="recurring">Recurring</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="bill-frequency" className={labelClasses}>
                        Frequency
                    </label>
                    <select
                        id="bill-frequency"
                        value={frequency}
                        onChange={(event) =>
                            setFrequency(event.target.value as BillFrequency)
                        }
                        className={inputClasses}
                    >
                        {BILL_FREQUENCIES.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="bill-category" className={labelClasses}>
                        Category
                    </label>
                    <select
                        id="bill-category"
                        value={category}
                        onChange={(event) =>
                            setCategory(
                                event.target.value as TransactionCategory
                            )
                        }
                        className={inputClasses}
                    >
                        {BILL_CATEGORIES.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="bill-account" className={labelClasses}>
                        Account
                    </label>
                    <input
                        id="bill-account"
                        type="text"
                        list="bill-account-options"
                        value={account}
                        onChange={(event) => setAccount(event.target.value)}
                        placeholder="e.g., HDFC Savings"
                        className={inputClasses}
                    />
                    <datalist id="bill-account-options">
                        {accounts.map((option) => (
                            <option key={option} value={option} />
                        ))}
                    </datalist>
                </div>
            </div>

            <div>
                <label htmlFor="bill-notes" className={labelClasses}>
                    Notes{" "}
                    <span className="normal-case tracking-normal text-[#C8C2B6]">
                        (optional)
                    </span>
                </label>
                <textarea
                    id="bill-notes"
                    rows={2}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Anything useful to remember..."
                    className={`${inputClasses} h-auto resize-none py-2`}
                />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#EFECE4] pt-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                </button>
                <button
                    type="submit"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#825806]"
                >
                    <Save className="h-3.5 w-3.5" />
                    {initialBill ? "Update bill" : "Save bill"}
                </button>
            </div>
        </form>
    );
};

export default AddBillForm;
