import React, { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";
import { toast } from "sonner";
import type { Transaction } from "../types/finance";
import { TransactionFormModal } from "../components/transactions/TransactionFormModal";
import {
    normalizeTransaction,
    formatSpacedINR,
} from "../components/transactions/transactionUtils";
import { ConfirmDeleteDialog } from "../components/transaction-details/ConfirmDeleteDialog";
import { DetailsCompleteness } from "../components/transaction-details/DetailsCompleteness";
import { DetailsHeader } from "../components/transaction-details/DetailsHeader";
import { DetailsHero } from "../components/transaction-details/DetailsHero";
import { DetailsQuickFacts } from "../components/transaction-details/DetailsQuickFacts";
import {
    ExtraDetailsForm,
    type ExtraDetailsPatch,
} from "../components/transaction-details/ExtraDetailsForm";
import { ReceiptAttachment } from "../components/transaction-details/ReceiptAttachment";

export interface TransactionDetailsPageProps {
    transactions: Transaction[];
    onUpdateTransaction: (
        updated: Transaction
    ) => Promise<Transaction | void> | Transaction | void;
    onAddTransaction?: (
        transaction: Omit<Transaction, "id">
    ) => Promise<Transaction | void> | Transaction | void;
    onDeleteTransaction?: (id: string) => Promise<void> | void;
}

interface TransactionDetailsViewProps extends TransactionDetailsPageProps {
    transaction: Transaction;
}

interface ReceiptState {
    name?: string;
    dataUrl?: string;
}

const TransactionDetailsView: React.FC<TransactionDetailsViewProps> = ({
    transaction,
    transactions,
    onUpdateTransaction,
    onAddTransaction,
    onDeleteTransaction,
}) => {
    const navigate = useNavigate();

    const [receipt, setReceipt] = useState<ReceiptState>(() => ({
        name: transaction.receiptName,
        dataUrl: transaction.receiptDataUrl,
    }));
    const [receiptBaseline, setReceiptBaseline] = useState<ReceiptState>(() => ({
        name: transaction.receiptName,
        dataUrl: transaction.receiptDataUrl,
    }));
    const [savingExtra, setSavingExtra] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [editing, setEditing] = useState(false);

    const accounts = useMemo(
        () =>
            Array.from(
                new Set(
                    transactions
                        .flatMap((item) => [item.account, item.toAccount])
                        .filter((name): name is string => Boolean(name))
                )
            ),
        [transactions]
    );

    const receiptChanged =
        receipt.name !== receiptBaseline.name ||
        receipt.dataUrl !== receiptBaseline.dataUrl;

    const goBack = useCallback(() => navigate("/transactions"), [navigate]);

    const handleCopyId = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(transaction.id);
            toast.success("Transaction ID copied", {
                id: "transaction-copy-id",
            });
        } catch {
            toast.error("Could not copy the ID", {
                description: "Your browser blocked clipboard access.",
                id: "transaction-copy-id",
            });
        }
    }, [transaction.id]);

    const handleSaveExtra = useCallback(
        async (patch: ExtraDetailsPatch): Promise<boolean> => {
            setSavingExtra(true);
            try {
                const updated: Transaction = {
                    ...transaction,
                    ...patch,
                    receiptName: receipt.name?.trim() || undefined,
                    receiptDataUrl: receipt.dataUrl,
                };
                await onUpdateTransaction(updated);
                setReceiptBaseline(receipt);
                toast.success("Transaction details saved", {
                    id: "transaction-save-extra",
                });
                return true;
            } catch (err) {
                toast.error("Failed to save transaction details", {
                    id: "transaction-save-extra",
                    description:
                        err instanceof Error ? err.message : "Please try again.",
                });
                return false;
            } finally {
                setSavingExtra(false);
            }
        },
        [onUpdateTransaction, receipt, transaction]
    );

    const handleSaveCore = useCallback(
        async (payload: Omit<Transaction, "id">, existing?: Transaction) => {
            if (!existing) return;
            try {
                const updated = normalizeTransaction({
                    ...existing,
                    ...payload,
                    id: existing.id,
                });
                await onUpdateTransaction(updated);
                setEditing(false);
                toast.success("Transaction updated", {
                    description: updated.title,
                    id: "transaction-save-core",
                });
            } catch (err) {
                toast.error("Could not update transaction", {
                    id: "transaction-save-core",
                    description:
                        err instanceof Error ? err.message : "Please try again.",
                });
            }
        },
        [onUpdateTransaction]
    );

    const handleDuplicate = useCallback(async () => {
        if (!onAddTransaction) {
            toast.info("Duplicating is unavailable right now");
            return;
        }
        try {
            const { id: ignoredId, ...rest } = transaction;
            void ignoredId;
            const created = await onAddTransaction({
                ...rest,
                title: `${transaction.title} (copy)`,
            });
            toast.success("Transaction duplicated", {
                description: transaction.title,
                id: "transaction-duplicate",
            });
            if (created) {
                navigate(`/transactions/${created.id}`, {
                    state: { transaction: created },
                });
            }
        } catch (err) {
            toast.error("Could not duplicate transaction", {
                id: "transaction-duplicate",
                description:
                    err instanceof Error ? err.message : "Please try again.",
            });
        }
    }, [navigate, onAddTransaction, transaction]);

    const handleDelete = useCallback(async () => {
        if (!onDeleteTransaction) return;
        setDeleting(true);
        try {
            await onDeleteTransaction(transaction.id);
            toast.success("Transaction deleted", {
                id: "transaction-delete",
                description: transaction.title,
            });
            navigate("/transactions");
        } catch (err) {
            toast.error("Failed to delete transaction", {
                id: "transaction-delete",
                description:
                    err instanceof Error ? err.message : "Please try again.",
            });
            setDeleting(false);
            setConfirmingDelete(false);
        }
    }, [navigate, onDeleteTransaction, transaction]);

    return (
        <div className="font-inter min-h-full bg-[#FAF8F3] text-stone-900 antialiased">
            <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
                <DetailsHeader
                    transactionId={transaction.id}
                    canDelete={Boolean(onDeleteTransaction)}
                    saving={deleting}
                    onBack={goBack}
                    onEdit={() => setEditing(true)}
                    onDuplicate={() => void handleDuplicate()}
                    onCopyId={() => void handleCopyId()}
                    onDelete={() => setConfirmingDelete(true)}
                />

                <DetailsHero transaction={transaction} />
                <DetailsQuickFacts transaction={transaction} />

                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <ExtraDetailsForm
                        transaction={transaction}
                        saving={savingExtra}
                        dirtyOverride={receiptChanged}
                        onSave={handleSaveExtra}
                        onCancel={goBack}
                    />

                    <div className="space-y-4 lg:sticky lg:top-4">
                        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-[0_1px_2px_rgba(28,25,23,0.02)]">
                            <ReceiptAttachment
                                receiptName={receipt.name}
                                receiptDataUrl={receipt.dataUrl}
                                onChange={(name, dataUrl) =>
                                    setReceipt({ name, dataUrl })
                                }
                            />
                        </div>

                        <DetailsCompleteness
                            transaction={transaction}
                            hasReceipt={Boolean(receipt.dataUrl)}
                        />
                    </div>
                </div>
            </div>

            {editing && (
                <TransactionFormModal
                    mode="edit"
                    initialTransaction={transaction}
                    accounts={accounts}
                    defaultMonth={transaction.month}
                    onClose={() => setEditing(false)}
                    onSave={handleSaveCore}
                />
            )}

            {confirmingDelete && (
                <ConfirmDeleteDialog
                    title={`${transaction.title} · ${formatSpacedINR(
                        transaction.amount
                    )}`}
                    saving={deleting}
                    onCancel={() => setConfirmingDelete(false)}
                    onConfirm={() => void handleDelete()}
                />
            )}
        </div>
    );
};

export const TransactionDetailsPage: React.FC<TransactionDetailsPageProps> = ({
    transactions,
    onUpdateTransaction,
    onAddTransaction,
    onDeleteTransaction,
}) => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const transaction = transactions.find((t) => t.id === id) ?? null;

    if (!transaction) {
        return (
            <div className="font-inter min-h-full bg-[#FAF8F3] text-stone-900">
                <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 text-center shadow-[0_1px_2px_rgba(28,25,23,0.02)] sm:p-8">
                        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FDF3D7] text-[#9A6B0A]">
                            <SearchX className="h-6 w-6" />
                        </span>
                        <h1 className="mt-3 text-lg font-bold text-stone-900">
                            Transaction Not Found
                        </h1>
                        <p className="mt-1 text-xs text-stone-500">
                            No transaction matched ID{" "}
                            <span className="font-mono">{id}</span>.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/transactions")}
                            className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#9A6B0A] px-5 text-xs font-semibold text-white transition hover:bg-[#825806]"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Back to Transactions</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <TransactionDetailsView
            key={transaction.id}
            transaction={transaction}
            transactions={transactions}
            onUpdateTransaction={onUpdateTransaction}
            onAddTransaction={onAddTransaction}
            onDeleteTransaction={onDeleteTransaction}
        />
    );
};

export default TransactionDetailsPage;
