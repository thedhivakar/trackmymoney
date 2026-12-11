import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Transaction } from "../types/finance";
import { TransactionFilters } from "../components/transactions/TransactionFilters";
import { TransactionFormModal } from "../components/transactions/TransactionFormModal";
import { TransactionInsights } from "../components/transactions/TransactionInsights";
import { TransactionPageHeader } from "../components/transactions/TransactionPageHeader";
import { TransactionSummaryCards } from "../components/transactions/TransactionSummaryCards";
import { TransactionTable } from "../components/transactions/TransactionTable";
import { useTransactionFilters } from "../components/transactions/useTransactionFilters";
import {
    exportTransactionsToCsv,
    formatSpacedINR,
    getCurrentMonthLabel,
    normalizeTransaction,
    type RawTransaction,
} from "../components/transactions/transactionUtils";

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

const DENSE_STORAGE_KEY = "tmm_transactions_dense";

const readDensePreference = (): boolean => {
    try {
        return window.localStorage.getItem(DENSE_STORAGE_KEY) === "1";
    } catch {
        return false;
    }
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

    const activeTransactions = useMemo(
        () => (transactions ?? []).map(normalizeTransaction),
        [transactions]
    );

    const [selectedIds, setSelectedIds] = useState<Set<string>>(
        () => new Set()
    );
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(pageSize);
    const [dense, setDense] = useState(readDensePreference);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [addSeed, setAddSeed] = useState<Transaction | null>(null);
    const [editingTransaction, setEditingTransaction] =
        useState<Transaction | null>(null);

    const {
        typeFilter,
        setTypeFilter,
        selectedCategory,
        setSelectedCategory,
        tableSearch,
        setTableSearch,
        filterDialogOpen,
        toggleFilterDialog,
        closeFilterDialog,
        draftMonth,
        setDraftMonth,
        draftAccount,
        setDraftAccount,
        draftDateRange,
        setDraftDateRange,
        draftMinAmount,
        setDraftMinAmount,
        draftMaxAmount,
        setDraftMaxAmount,
        draftSearch,
        setDraftSearch,
        months,
        accounts,
        activeOtherFilterCount,
        typeCounts,
        filteredTransactions,
        applyOtherFilters,
        resetOtherFilters,
    } = useTransactionFilters(activeTransactions);

    useEffect(() => {
        if (!error) return;
        toast.error("Could not load transactions", {
            id: "transactions-load-error",
            description: error,
        });
    }, [error]);

    const validSelectedIds = useMemo(() => {
        const validIds = new Set(activeTransactions.map((tx) => tx.id));
        const next = new Set<string>();
        selectedIds.forEach((id) => {
            if (validIds.has(id)) next.add(id);
        });
        return next;
    }, [activeTransactions, selectedIds]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / rowsPerPage)
    );
    const safePage = Math.min(currentPage, totalPages);

    const paginatedTransactions = useMemo(() => {
        const start = (safePage - 1) * rowsPerPage;
        return filteredTransactions.slice(start, start + rowsPerPage);
    }, [filteredTransactions, safePage, rowsPerPage]);

    const { totalIncome, totalExpenses, netSavings } = useMemo(() => {
        const income = activeTransactions
            .filter((tx) => tx.amount > 0)
            .reduce((acc, tx) => acc + tx.amount, 0);
        const expenses = activeTransactions
            .filter((tx) => tx.amount < 0)
            .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

        return {
            totalIncome: income,
            totalExpenses: expenses,
            netSavings: income - expenses,
        };
    }, [activeTransactions]);

    const toggleRowSelection = useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }, []);

    const toggleSelectAllPageRows = useCallback(() => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            const allSelected =
                paginatedTransactions.length > 0 &&
                paginatedTransactions.every((tx) => next.has(tx.id));

            if (allSelected) {
                paginatedTransactions.forEach((tx) => next.delete(tx.id));
            } else {
                paginatedTransactions.forEach((tx) => next.add(tx.id));
            }
            return next;
        });
    }, [paginatedTransactions]);

    const handleViewTransaction = useCallback(
        (transaction: Transaction) => {
            onSelectTransaction?.(transaction);
            navigate(`/transactions/${transaction.id}`, {
                state: { transaction },
            });
        },
        [navigate, onSelectTransaction]
    );

    const handleOpenAdd = useCallback(() => {
        setAddSeed(null);
        setIsAddModalOpen(true);
    }, []);

    const handleDuplicateTransaction = useCallback(
        (transaction: Transaction) => {
            setAddSeed({
                ...transaction,
                title: `${transaction.title} (copy)`,
            });
            setIsAddModalOpen(true);
            toast.info("Duplicating transaction", {
                description: "Review the details and save to create the copy.",
                id: "transaction-duplicate",
            });
        },
        []
    );

    const handleCreateTransaction = useCallback(
        async (payload: Omit<Transaction, "id">) => {
            const { id: ignoredId, ...cleanPayload } = payload as Transaction;
            void ignoredId;
            const result = await onAddTransaction(cleanPayload);
            const created = normalizeTransaction(
                (result as RawTransaction) ?? {
                    ...cleanPayload,
                    id: String(Date.now()),
                }
            );
            setIsAddModalOpen(false);
            setAddSeed(null);
            setCurrentPage(1);
            toast.success("Transaction added", {
                description: `${created.title} · ${formatSpacedINR(created.amount)}`,
            });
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
            setEditingTransaction(null);
            toast.success("Transaction updated", {
                description: updated.title,
            });
        },
        [onUpdateTransaction]
    );

    const handleDeleteTransaction = useCallback(
        async (id: string) => {
            try {
                await onDeleteTransaction(id);
                setSelectedIds((prev) => {
                    const next = new Set(prev);
                    next.delete(id);
                    return next;
                });
                toast.success("Transaction deleted");
            } catch (err) {
                toast.error("Could not delete transaction", {
                    description:
                        err instanceof Error ? err.message : "Please try again.",
                });
            }
        },
        [onDeleteTransaction]
    );

    const handleBulkDelete = useCallback(async () => {
        if (validSelectedIds.size === 0 || bulkDeleting) return;

        const idsToDelete = Array.from(validSelectedIds);
        const deletedIds: string[] = [];
        setBulkDeleting(true);

        try {
            for (const id of idsToDelete) {
                await onDeleteTransaction(id);
                deletedIds.push(id);
            }
        } catch (err) {
            const remaining = idsToDelete.length - deletedIds.length;
            toast.error("Could not delete all selected transactions", {
                description:
                    deletedIds.length > 0
                        ? `${deletedIds.length} deleted, ${remaining} remaining. ${
                              err instanceof Error ? err.message : ""
                          }`
                        : err instanceof Error
                            ? err.message
                            : "Please try again.",
            });
        } finally {
            if (deletedIds.length > 0) {
                setSelectedIds((prev) => {
                    const next = new Set(prev);
                    deletedIds.forEach((id) => next.delete(id));
                    return next;
                });
                if (deletedIds.length === idsToDelete.length) {
                    toast.success(
                        `${deletedIds.length} transaction${
                            deletedIds.length === 1 ? "" : "s"
                        } deleted`
                    );
                }
            }
            setBulkDeleting(false);
        }
    }, [validSelectedIds, bulkDeleting, onDeleteTransaction]);

    const handleExport = useCallback(() => {
        if (filteredTransactions.length === 0) {
            toast.info("Nothing to export", {
                description: "Adjust your filters to include some transactions.",
            });
            return;
        }

        const stamp = new Date().toISOString().slice(0, 10);
        const count = exportTransactionsToCsv(
            filteredTransactions,
            `transactions-${stamp}.csv`
        );

        toast.success(
            `Exported ${count} transaction${count === 1 ? "" : "s"}`,
            {
                description: "Your CSV download should start shortly.",
            }
        );
    }, [filteredTransactions]);

    const handleToggleDense = useCallback(() => {
        setDense((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem(
                    DENSE_STORAGE_KEY,
                    next ? "1" : "0"
                );
            } catch {
                // ignore storage failures
            }
            toast.info(next ? "Compact view enabled" : "Comfortable view enabled", {
                id: "transactions-density",
            });
            return next;
        });
    }, []);

    return (
        <div className="font-inter space-y-5 p-6 text-stone-900 sm:p-8">
            <TransactionPageHeader
                selectedCount={validSelectedIds.size}
                bulkDeleting={bulkDeleting}
                exportCount={filteredTransactions.length}
                dense={dense}
                onBulkDelete={() => void handleBulkDelete()}
                onClearSelection={() => setSelectedIds(new Set())}
                onToggleDense={handleToggleDense}
                onExport={handleExport}
                onAddTransaction={handleOpenAdd}
            />

            <TransactionSummaryCards
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
                netSavings={netSavings}
            />

            <TransactionInsights transactions={filteredTransactions} />

            <TransactionFilters
                typeFilter={typeFilter}
                typeCounts={typeCounts}
                selectedCategory={selectedCategory}
                tableSearch={tableSearch}
                filterDialogOpen={filterDialogOpen}
                activeOtherFilterCount={activeOtherFilterCount}
                months={months}
                accounts={accounts}
                draftMonth={draftMonth}
                draftAccount={draftAccount}
                draftDateRange={draftDateRange}
                draftMinAmount={draftMinAmount}
                draftMaxAmount={draftMaxAmount}
                draftSearch={draftSearch}
                onTypeFilterChange={(value) => {
                    setTypeFilter(value);
                    setCurrentPage(1);
                }}
                onCategoryChange={(value) => {
                    setSelectedCategory(value);
                    setCurrentPage(1);
                }}
                onSearchChange={(value) => {
                    setTableSearch(value);
                    setCurrentPage(1);
                }}
                onToggleFilterDialog={toggleFilterDialog}
                onCloseFilterDialog={closeFilterDialog}
                onDraftMonthChange={setDraftMonth}
                onDraftAccountChange={setDraftAccount}
                onDraftDateRangeChange={setDraftDateRange}
                onDraftMinAmountChange={setDraftMinAmount}
                onDraftMaxAmountChange={setDraftMaxAmount}
                onDraftSearchChange={setDraftSearch}
                onApplyFilters={(event) => {
                    applyOtherFilters(event);
                    setCurrentPage(1);
                }}
                onResetFilters={() => {
                    resetOtherFilters();
                    setCurrentPage(1);
                    toast.info("Filters reset", {
                        id: "transactions-filters-reset",
                    });
                }}
            />

            <TransactionTable
                loading={loading}
                transactions={paginatedTransactions}
                filteredCount={filteredTransactions.length}
                pageSize={rowsPerPage}
                currentPage={safePage}
                totalPages={totalPages}
                dense={dense}
                selectedIds={validSelectedIds}
                onToggleRowSelection={toggleRowSelection}
                onToggleSelectAllPageRows={toggleSelectAllPageRows}
                onViewTransaction={handleViewTransaction}
                onDuplicateTransaction={handleDuplicateTransaction}
                onEditTransaction={setEditingTransaction}
                onDeleteTransaction={(id) => void handleDeleteTransaction(id)}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => {
                    setRowsPerPage(size);
                    setCurrentPage(1);
                }}
            />

            {isAddModalOpen && (
                <TransactionFormModal
                    mode="add"
                    initialTransaction={addSeed}
                    accounts={accounts}
                    defaultMonth={addSeed?.month ?? getCurrentMonthLabel()}
                    onClose={() => {
                        setIsAddModalOpen(false);
                        setAddSeed(null);
                    }}
                    onSave={handleCreateTransaction}
                />
            )}

            {editingTransaction && (
                <TransactionFormModal
                    mode="edit"
                    initialTransaction={editingTransaction}
                    accounts={accounts}
                    defaultMonth={
                        editingTransaction.month || getCurrentMonthLabel()
                    }
                    onClose={() => setEditingTransaction(null)}
                    onSave={handleSaveEditedTransaction}
                />
            )}
        </div>
    );
};

export default TransactionPage;
