import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Transaction } from "../types/finance";

export interface TransactionDetailsPageProps {
    transactions: Transaction[];
    onUpdateTransaction: (
        updated: Transaction
    ) => Promise<Transaction | void> | Transaction | void;
    onDeleteTransaction?: (id: string) => Promise<void> | void;
}

const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.abs(value)
    );

const formatSignedSpacedINR = (amount: number): string => {
    const formatted = formatINR(amount);
    return amount < 0 ? `- ₹${formatted}` : `+ ₹${formatted}`;
};

export const TransactionDetailsPage: React.FC<TransactionDetailsPageProps> = ({
    transactions,
    onUpdateTransaction,
    onDeleteTransaction,
}) => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const transaction = transactions.find((t) => t.id === id) ?? null;

    const [paymentMode, setPaymentMode] = useState("");
    const [referenceId, setReferenceId] = useState("");
    const [location, setLocation] = useState("");
    const [tagsInput, setTagsInput] = useState("");
    const [notes, setNotes] = useState("");
    const [receiptName, setReceiptName] = useState<string | undefined>(undefined);
    const [receiptDataUrl, setReceiptDataUrl] = useState<string | undefined>(
        undefined
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedBanner, setSavedBanner] = useState(false);

    useEffect(() => {
        if (!transaction) return;
        setPaymentMode(transaction.paymentMode ?? "");
        setReferenceId(transaction.referenceId ?? "");
        setLocation(transaction.location ?? "");
        setTagsInput((transaction.tags ?? []).join(", "));
        setNotes(transaction.notes ?? "");
        setReceiptName(transaction.receiptName);
        setReceiptDataUrl(transaction.receiptDataUrl);
        setSavedBanner(false);
        setError(null);
    }, [transaction]);

    if (!transaction) {
        return (
            <div className="font-inter min-h-full bg-[#FAF8F3] px-4 py-8 text-stone-900 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-3xl rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center shadow-[0_1px_2px_rgba(28,25,23,0.02)]">
                    <h1 className="text-lg font-bold text-stone-900">
                        Transaction Not Found
                    </h1>
                    <p className="mt-1 text-xs text-stone-500">
                        No transaction matched ID <span className="font-mono">{id}</span>.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/transactions")}
                        className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-full bg-[#9A6B0A] px-5 text-xs font-semibold text-white transition hover:bg-[#825806]"
                    >
                        ← Back to Transactions
                    </button>
                </div>
            </div>
        );
    }

    const inputClasses =
        "border-[#EAE5DA] bg-[#FCFBF7] text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A]";

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setReceiptName(file.name);
                setReceiptDataUrl(reader.result);
                setSavedBanner(false);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveReceipt = () => {
        setReceiptName(undefined);
        setReceiptDataUrl(undefined);
        setSavedBanner(false);
    };

    const handleSaveExtraDetails = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSavedBanner(false);
        setSaving(true);

        try {
            const parsedTags = tagsInput
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean);

            const updated: Transaction = {
                ...transaction,
                paymentMode: paymentMode.trim() || undefined,
                referenceId: referenceId.trim() || undefined,
                location: location.trim() || undefined,
                tags: parsedTags.length > 0 ? parsedTags : undefined,
                notes: notes.trim() || undefined,
                receiptName,
                receiptDataUrl,
            };

            await onUpdateTransaction(updated);
            setSavedBanner(true);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to save transaction details."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!onDeleteTransaction) return;
        setSaving(true);
        try {
            await onDeleteTransaction(transaction.id);
            navigate("/transactions");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to delete transaction."
            );
            setSaving(false);
        }
    };

    const isImageReceipt =
        Boolean(receiptDataUrl) &&
        (receiptDataUrl?.startsWith("data:image/") ||
            Boolean(receiptName?.match(/\.(png|jpe?g|webp|gif)$/i)));

    return (
        <div className="font-inter min-h-full bg-[#FAF8F3] text-stone-900 antialiased">
            <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/transactions")}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-4 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
                    >
                        <span>←</span>
                        <span>Back to Transactions</span>
                    </button>

                    <div className="flex items-center gap-2">
                        <span className="rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-3 py-1 font-mono text-[11px] text-stone-500">
                            ID: {transaction.id}
                        </span>
                        {onDeleteTransaction && (
                            <button
                                type="button"
                                disabled={saving}
                                onClick={handleDelete}
                                className="h-9 cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600">
                        {error}
                    </div>
                )}

                <div className="mb-5 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.02)]">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-lg font-bold tracking-tight text-stone-900">
                                    {transaction.title}
                                </h1>
                                <span className="rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                                    {transaction.category}
                                </span>
                                <span className="rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                                    {transaction.account}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-stone-500">
                                {transaction.subtitle} · {transaction.date} ·{" "}
                                {transaction.time}
                            </p>
                        </div>

                        <div className="rounded-xl border border-[#EFECE4] bg-[#FAF8F3] px-4 py-2 text-left sm:text-right">
                            <span className="block text-[11px] text-stone-500">
                                Amount
                            </span>
                            <span
                                className={`mt-0.5 block text-lg font-bold tabular-nums ${transaction.amount < 0
                                        ? "text-rose-600"
                                        : "text-amber-700"
                                    }`}
                            >
                                {formatSignedSpacedINR(transaction.amount)}
                            </span>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={handleSaveExtraDetails}
                    className="space-y-5 rounded-2xl border border-[#EAE5DA] bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.02)]"
                >
                    <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3.5">
                        <div>
                            <h2 className="text-sm font-semibold text-stone-900">
                                Add More Details &amp; Bill Photo
                            </h2>
                            <p className="mt-0.5 text-xs text-stone-500">
                                Attach a bill/invoice photo, payment channel, reference number,
                                tags, and detailed notes for this transaction.
                            </p>
                        </div>
                        {savedBanner && (
                            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-[#9A6B0A]">
                                ✓ Extra details saved
                            </span>
                        )}
                    </div>

                    <div className="rounded-xl border border-dashed border-[#DFD6C3] bg-[#FCFBF7] p-4">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <div className="text-xs font-semibold text-stone-800">
                                    Bill / Receipt Attachment
                                </div>
                                <p className="mt-0.5 text-[11px] text-stone-500">
                                    Upload a photo (JPG, PNG, WEBP) or PDF copy of your bill.
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <label className="inline-flex h-8 cursor-pointer items-center rounded-full bg-[#9A6B0A] px-4 text-xs font-semibold text-white transition hover:bg-[#825806]">
                                    <span>
                                        {receiptDataUrl ? "Replace Bill" : "Upload Bill Photo"}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>

                                {receiptDataUrl && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveReceipt}
                                        className="h-8 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-600 transition hover:bg-stone-50"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>

                        {receiptDataUrl && (
                            <div className="mt-4 rounded-xl border border-[#EFECE4] bg-white p-3">
                                <div className="mb-2 flex items-center justify-between text-xs">
                                    <span className="font-medium text-stone-800">
                                        {receiptName ?? "Attached Bill"}
                                    </span>
                                    {!isImageReceipt && (
                                        <a
                                            href={receiptDataUrl}
                                            download={receiptName ?? "bill-attachment"}
                                            className="font-medium text-[#9A6B0A] underline"
                                        >
                                            Download File
                                        </a>
                                    )}
                                </div>

                                {isImageReceipt && (
                                    <img
                                        src={receiptDataUrl}
                                        alt={receiptName ?? "Transaction bill"}
                                        className="max-h-72 w-full rounded-lg bg-[#FAF8F3] object-contain"
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Payment Channel / Mode
                            </label>
                            <input
                                type="text"
                                value={paymentMode}
                                onChange={(e) => setPaymentMode(e.target.value)}
                                placeholder="e.g., UPI QR, GPay, IMPS, Auto-Debit"
                                className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                            />
                        </div>

                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Reference / UTR / Invoice ID
                            </label>
                            <input
                                type="text"
                                value={referenceId}
                                onChange={(e) => setReferenceId(e.target.value)}
                                placeholder="e.g., UTR/634910442190 or INV-104"
                                className={`h-9 w-full rounded-xl border px-3 font-mono text-[11px] focus:outline-none ${inputClasses}`}
                            />
                        </div>

                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Location / Branch
                            </label>
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g., T. Nagar, Chennai"
                                className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                            />
                        </div>

                        <div>
                            <label className="mb-1 block font-medium text-stone-700">
                                Tags (comma-separated)
                            </label>
                            <input
                                type="text"
                                value={tagsInput}
                                onChange={(e) => setTagsInput(e.target.value)}
                                placeholder="e.g., bill-attached, reimbursable, monthly"
                                className={`h-9 w-full rounded-xl border px-3 focus:outline-none ${inputClasses}`}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1 block font-medium text-stone-700">
                                Detailed Notes / Breakdown
                            </label>
                            <textarea
                                rows={4}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add itemized notes, warranty info, split share, or reminder details..."
                                className={`w-full rounded-xl border p-3 focus:outline-none ${inputClasses}`}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-1 text-xs">
                        <button
                            type="button"
                            onClick={() => navigate("/transactions")}
                            className="h-9 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-4 font-medium text-stone-700 transition hover:bg-stone-50"
                        >
                            Back
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="h-9 cursor-pointer rounded-full bg-[#9A6B0A] px-5 font-semibold text-white shadow-xs transition hover:bg-[#825806] disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save Extra Details"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TransactionDetailsPage;