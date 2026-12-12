
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Transaction, TransactionType } from "../types/finance";

import { TransactionFilters } from "../components/transactions/TransactionFilters";
import { TransactionFormModal } from "../components/transactions/TransactionFormModal";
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
    onSearchChange?: (query: string) => void;

    onAddTransaction: (
        transaction: Omit<Transaction, "id">
    ) => Promise<Transaction | void> | Transaction | void;

    onSelectTransaction?: (transaction: Transaction) => void;

    onUpdateTransaction: (
        transaction: Transaction
    ) => Promise<Transaction | void> | Transaction | void;

    onDeleteTransaction: (id: string) => Promise<void> | void;
}

export const TransactionPage: React.FC<TransactionPageProps> = ({
    transactions,
    loading = false,
    error = null,
    pageSize = 6,
    externalSearchQuery = "",
    onSearchChange,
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

    const [addModal, setAddModal] = useState<{
        open: boolean;
        type: TransactionType;
        seed: Transaction | null;
    }>({
        open: false,
        type: "expense",
        seed: null,
    });

    const [editingTransaction, setEditingTransaction] =
        useState<Transaction | null>(null);

    // Transaction filters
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
    } = useTransactionFilters(activeTransactions, {
        search: externalSearchQuery,
        onSearchChange,
    });

    // Handle loading errors
    useEffect(() => {
        if (!error) return;

        toast.error("Could not load transactions", {
            id: "transactions-load-error",
            description: error,
        });
    }, [error]);

    // Keep only valid selected transaction IDs
    const validSelectedIds = useMemo(() => {
        const validIds = new Set(activeTransactions.map((tx) => tx.id));
        const next = new Set<string>();

        selectedIds.forEach((id) => {
            if (validIds.has(id)) next.add(id);
        });

        return next;
    }, [activeTransactions, selectedIds]);

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / rowsPerPage)
    );

    const safePage = Math.min(currentPage, totalPages);

    const paginatedTransactions = useMemo(() => {
        const start = (safePage - 1) * rowsPerPage;

        return filteredTransactions.slice(
            start,
            start + rowsPerPage
        );
    }, [filteredTransactions, safePage, rowsPerPage]);

    // Summary calculations
    const { totalIncome, totalExpenses, netSavings } = useMemo(() => {
        // Transfers must not affect income or expenses.
        const income = activeTransactions
            .filter((tx) => tx.type === "income")
            .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

        const expenses = activeTransactions
            .filter((tx) => tx.type === "expense")
            .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

        return {
            totalIncome: income,
            totalExpenses: expenses,
            netSavings: income - expenses,
        };
    }, [activeTransactions]);

    // Toggle individual row selection
    const toggleRowSelection = useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    }, []);

    // Select or deselect all rows on the current page
    const toggleSelectAllPageRows = useCallback(() => {
        setSelectedIds((prev) => {
            const next = new Set(prev);

            const allSelected =
                paginatedTransactions.length > 0 &&
                paginatedTransactions.every((tx) =>
                    next.has(tx.id)
                );

            if (allSelected) {
                paginatedTransactions.forEach((tx) =>
                    next.delete(tx.id)
                );
            } else {
                paginatedTransactions.forEach((tx) =>
                    next.add(tx.id)
                );
            }

            return next;
        });
    }, [paginatedTransactions]);

    // View transaction details
    const handleViewTransaction = useCallback(
        (transaction: Transaction) => {
            onSelectTransaction?.(transaction);

            navigate(`/transactions/${transaction.id}`, {
                state: { transaction },
            });
        },
        [navigate, onSelectTransaction]
    );

    // Open add transaction modal
    const handleOpenAdd = useCallback(
        (type: TransactionType = "expense") => {
            setAddModal({
                open: true,
                type,
                seed: null,
            });
        },
        []
    );

    // Duplicate transaction
    const handleDuplicateTransaction = useCallback(
        (transaction: Transaction) => {
            setAddModal({
                open: true,
                type: transaction.type,
                seed: {
                    ...transaction,
                    title: `${transaction.title} (copy)`,
                },
            });

            toast.info("Duplicating transaction", {
                description:
                    "Review the details and save to create the copy.",
                id: "transaction-duplicate",
            });
        },
        []
    );

    // Create transaction
    const handleCreateTransaction = useCallback(
        async (payload: Omit<Transaction, "id">) => {
            const { id: ignoredId, ...cleanPayload } =
                payload as Transaction;

            void ignoredId;

            const result = await onAddTransaction(cleanPayload);

            const created = normalizeTransaction(
                (result as RawTransaction) ?? {
                    ...cleanPayload,
                    id: String(Date.now()),
                }
            );

            if (
                cleanPayload.type === "transaction" &&
                created.type !== "transaction"
            ) {
                setAddModal({
                    open: false,
                    type: "expense",
                    seed: null,
                });

                setTypeFilter("expense");
                setCurrentPage(1);

                toast.error("Transfer was saved as an expense", {
                    id: "transfer-type-mismatch",
                    description:
                        "The backend server is running an outdated build. Restart it, then add the transfer again.",
                });

                return;
            }

            setAddModal({
                open: false,
                type: "expense",
                seed: null,
            });

            setTypeFilter(created.type);
            setCurrentPage(1);

            toast.success("Transaction added", {
                description:
                    created.type === "transaction" && created.toAccount
                        ? `${created.account} → ${created.toAccount} · ${formatSpacedINR(created.amount)}`
                        : `${created.title} · ${formatSpacedINR(created.amount)}`,
            });
        },
        [onAddTransaction, setTypeFilter]
    );

    // Update existing transaction
    const handleSaveEditedTransaction = useCallback(
        async (
            payload: Omit<Transaction, "id">,
            existing?: Transaction
        ) => {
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

            if (
                payload.type === "transaction" &&
                updated.type !== "transaction"
            ) {
                setEditingTransaction(null);

                toast.error("Transfer was saved as an expense", {
                    id: "transfer-type-mismatch",
                    description:
                        "The backend server is running an outdated build. Restart it, then edit the transfer again.",
                });

                return;
            }

            setEditingTransaction(null);

            toast.success("Transaction updated", {
                description: updated.title,
            });
        },
        [onUpdateTransaction]
    );

    // Delete individual transaction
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
                        err instanceof Error
                            ? err.message
                            : "Please try again.",
                });
            }
        },
        [onDeleteTransaction]
    );

    // Bulk delete selected transactions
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
            const remaining =
                idsToDelete.length - deletedIds.length;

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

    // Export filtered transactions to CSV
    const handleExport = useCallback(() => {
        if (filteredTransactions.length === 0) {
            toast.info("Nothing to export", {
                description:
                    "Adjust your filters to include some transactions.",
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
                description:
                    "Your CSV download should start shortly.",
            }
        );
    }, [filteredTransactions]);

    return (
        <div className="font-inter space-y-5 p-6 text-stone-900 sm:p-8">

            {/* Page Header */}
            <TransactionPageHeader
                selectedCount={validSelectedIds.size}
                bulkDeleting={bulkDeleting}
                exportCount={filteredTransactions.length}
                onBulkDelete={() => void handleBulkDelete()}
                onClearSelection={() => setSelectedIds(new Set())}
                onExport={handleExport}
                onAddTransaction={() => handleOpenAdd("expense")}
            />

            {/* Summary Cards */}
            <TransactionSummaryCards
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
                netSavings={netSavings}
            />

            {/* Filters */}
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

            {/* Transaction Table */}
            <TransactionTable
                loading={loading}
                transactions={paginatedTransactions}
                filteredCount={filteredTransactions.length}
                pageSize={rowsPerPage}
                currentPage={safePage}
                totalPages={totalPages}
                selectedIds={validSelectedIds}
                onToggleRowSelection={toggleRowSelection}
                onToggleSelectAllPageRows={toggleSelectAllPageRows}
                onViewTransaction={handleViewTransaction}
                onDuplicateTransaction={handleDuplicateTransaction}
                onEditTransaction={setEditingTransaction}
                onDeleteTransaction={(id) =>
                    void handleDeleteTransaction(id)
                }
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => {
                    setRowsPerPage(size);
                    setCurrentPage(1);
                }}
            />

            {/* Add Transaction Modal */}
            {addModal.open && (
                <TransactionFormModal
                    mode="add"
                    initialTransaction={addModal.seed}
                    initialType={addModal.type}
                    accounts={accounts}
                    defaultMonth={
                        addModal.seed?.month ?? getCurrentMonthLabel()
                    }
                    onClose={() =>
                        setAddModal({
                            open: false,
                            type: "expense",
                            seed: null,
                        })
                    }
                    onSave={handleCreateTransaction}
                />
            )}

            {/* Edit Transaction Modal */}
            {editingTransaction && (
                <TransactionFormModal
                    mode="edit"
                    initialTransaction={editingTransaction}
                    accounts={accounts}
                    defaultMonth={
                        editingTransaction.month ||
                        getCurrentMonthLabel()
                    }
                    onClose={() => setEditingTransaction(null)}
                    onSave={handleSaveEditedTransaction}
                />
            )}
        </div>
    );
};

export default TransactionPage;
