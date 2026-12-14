import React, { useEffect, useMemo, useState } from "react";
import {
    ArrowLeftRight,
    CalendarDays,
    Check,
    CreditCard,
    FileText,
    Loader2,
    MapPin,
    Pencil,
    Repeat,
    Tag,
    Trash2,
    X,
} from "lucide-react";
import type { Transaction } from "../../types/finance";
import {
    CATEGORY_META,
    formatDisplayDate,
    formatDisplayTime,
    formatSpacedINR,
    isRecurringTransaction,
    parseDateToLocalDate,
} from "./transactionUtils";

export interface TransactionDetailsDrawerProps {
    transaction: Transaction | null;
    savingNotes?: boolean;
    onClose: () => void;
    onEdit: (transaction: Transaction) => void;
    onDelete: (id: string) => void;
    onSaveNotes: (
        transaction: Transaction,
        notes: string
    ) => Promise<void> | void;
    onViewFull: (transaction: Transaction) => void;
}

const DetailRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
}> = ({ icon, label, value }) => (
    <div className="flex items-start justify-between gap-3 py-2.5">
        <span className="inline-flex items-center gap-2 text-[11.5px] font-medium text-[#78716C]">
            <span className="text-[#A8A29E]">{icon}</span>
            {label}
        </span>
        <span className="max-w-[60%] text-right text-[12.5px] font-semibold text-[#1C1917]">
            {value}
        </span>
    </div>
);

export const TransactionDetailsDrawer: React.FC<
    TransactionDetailsDrawerProps
> = ({
    transaction,
    savingNotes = false,
    onClose,
    onEdit,
    onDelete,
    onSaveNotes,
    onViewFull,
}) => {
    const [notes, setNotes] = useState(transaction?.notes ?? "");

    useEffect(() => {
        if (!transaction) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [transaction, onClose]);

    const monthlyEquivalent = useMemo(() => {
        if (!transaction) return null;
        const hint = `${transaction.title} ${transaction.subtitle}`.toLowerCase();
        if (/\bweekly\b/.test(hint)) return transaction.amount * 4.33;
        if (/\bquarterly\b/.test(hint)) return transaction.amount / 3;
        if (/\byearly|annual\b/.test(hint)) return transaction.amount / 12;
        return transaction.amount;
    }, [transaction]);

    if (!transaction) return null;

    const isExpense = transaction.type === "expense";
    const isTransfer = transaction.type === "transaction";
    const amountTone = isTransfer
        ? "text-[#9A6B0A]"
        : isExpense
          ? "text-[#A3201A]"
          : "text-[#0B4F3A]";
    const meta = CATEGORY_META[transaction.category] ?? CATEGORY_META.Shopping;
    const CategoryIcon = meta.icon;
    const recurring = isRecurringTransaction(transaction);
    const notesDirty = (transaction.notes ?? "") !== notes;
    const date = parseDateToLocalDate(transaction.date);

    return (
        <>
            <div
                className="fixed inset-0 z-[80] bg-[#57534E]/20 backdrop-blur-[1px]"
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Transaction details"
                className="fixed inset-y-0 right-0 z-[81] flex w-full max-w-md flex-col border-l border-[#EAE5DA] bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between gap-3 border-b border-[#F1EDE3] px-5 pt-5 pb-4">
                    <div className="min-w-0">
                        <span className="text-[10.5px] font-semibold tracking-[0.08em] text-[#A8A29E] uppercase">
                            Transaction details
                        </span>
                        <h2 className="mt-1 truncate text-lg font-bold text-[#1C1917]">
                            {transaction.title}
                        </h2>
                        <p className="truncate text-xs text-[#78716C]">
                            {transaction.subtitle}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[#EAE5DA] text-[#78716C] transition hover:bg-[#FAF7F0] hover:text-[#1C1917]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-5">
                    <div className="rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7] p-4">
                        <div className="flex items-center justify-between gap-3">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${meta.badge}`}
                            >
                                <CategoryIcon className="h-3.5 w-3.5" />
                                {isTransfer ? "Transfer" : transaction.category}
                            </span>
                            {recurring && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2 py-1 text-[10.5px] font-semibold text-[#9A6B0A]">
                                    <Repeat className="h-3 w-3" />
                                    Recurring
                                </span>
                            )}
                        </div>

                        <p
                            className={`mt-3 text-3xl font-bold tracking-tight tabular-nums ${amountTone}`}
                        >
                            {isTransfer ? "" : isExpense ? "− " : "+ "}
                            {formatSpacedINR(transaction.amount)}
                        </p>
                        <p className="mt-1 text-xs text-[#78716C]">
                            {transaction.account}
                            {isTransfer && transaction.toAccount
                                ? ` → ${transaction.toAccount}`
                                : ""}
                        </p>

                        {recurring && monthlyEquivalent != null && (
                            <p className="mt-2 text-[11px] font-medium text-[#9A6B0A]">
                                ≈ {formatSpacedINR(monthlyEquivalent)} / month
                            </p>
                        )}
                    </div>

                    <div className="mt-4 rounded-2xl border border-[#EAE5DA] px-4">
                        <DetailRow
                            icon={<CalendarDays className="h-3.5 w-3.5" />}
                            label="Date & time"
                            value={
                                <span>
                                    {date
                                        ? formatDisplayDate(transaction.date)
                                        : transaction.date}
                                    <span className="block text-[11px] font-normal text-[#78716C]">
                                        {formatDisplayTime(transaction.time)}
                                    </span>
                                </span>
                            }
                        />
                        <div className="border-t border-[#F4F1EA]" />
                        <DetailRow
                            icon={<CreditCard className="h-3.5 w-3.5" />}
                            label="Payment mode"
                            value={transaction.paymentMode || "—"}
                        />
                        <div className="border-t border-[#F4F1EA]" />
                        <DetailRow
                            icon={<ArrowLeftRight className="h-3.5 w-3.5" />}
                            label="Type"
                            value={
                                isTransfer
                                    ? "Transfer"
                                    : isExpense
                                      ? "Expense"
                                      : "Income"
                            }
                        />
                        {transaction.referenceId && (
                            <>
                                <div className="border-t border-[#F4F1EA]" />
                                <DetailRow
                                    icon={<FileText className="h-3.5 w-3.5" />}
                                    label="Reference"
                                    value={transaction.referenceId}
                                />
                            </>
                        )}
                        {transaction.location && (
                            <>
                                <div className="border-t border-[#F4F1EA]" />
                                <DetailRow
                                    icon={<MapPin className="h-3.5 w-3.5" />}
                                    label="Location"
                                    value={transaction.location}
                                />
                            </>
                        )}
                        {(transaction.tags ?? []).length > 0 && (
                            <>
                                <div className="border-t border-[#F4F1EA]" />
                                <DetailRow
                                    icon={<Tag className="h-3.5 w-3.5" />}
                                    label="Tags"
                                    value={(transaction.tags ?? []).join(", ")}
                                />
                            </>
                        )}
                    </div>

                    <div className="mt-4">
                        <div className="mb-1.5 flex items-center justify-between">
                            <label
                                htmlFor="drawer-notes"
                                className="text-[11px] font-semibold tracking-[0.06em] text-[#736E5E] uppercase"
                            >
                                Notes
                            </label>
                            {notesDirty && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        void onSaveNotes(transaction, notes)
                                    }
                                    disabled={savingNotes}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-1 text-[10.5px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE] disabled:opacity-50"
                                >
                                    {savingNotes ? (
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                        <Check className="h-3 w-3" />
                                    )}
                                    Save
                                </button>
                            )}
                        </div>
                        <textarea
                            id="drawer-notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Add a note for this transaction..."
                            className="w-full resize-none rounded-xl border border-[#EAE5DA] bg-white px-3 py-2.5 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#F1EDE3] px-5 py-4">
                    <button
                        type="button"
                        onClick={() => onViewFull(transaction)}
                        className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#9A6B0A] px-3 text-xs font-semibold text-white transition hover:bg-[#855C09]"
                    >
                        <FileText className="h-3.5 w-3.5" />
                        View Details
                    </button>
                    <button
                        type="button"
                        onClick={() => onEdit(transaction)}
                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-semibold text-[#44403C] transition hover:bg-[#FAF7F0]"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(transaction.id)}
                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#F0C4C0] bg-white px-3 text-xs font-semibold text-[#A3201A] transition hover:bg-[#FBEAE8]"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                    </button>
                </div>
            </aside>
        </>
    );
};

export default TransactionDetailsDrawer;
