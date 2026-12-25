import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Transaction, TransactionType } from "../types/finance";

import { ConfirmDeleteDialog } from "../components/transaction-details/ConfirmDeleteDialog";
import { TransactionDetailsDrawer } from "../components/transactions/TransactionDetailsDrawer";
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
    parseDateToLocalDate,
    parseMonthYearTimestamp,
    toDateInputValue,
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

    onUpdateTransaction?: (
        transaction: Transaction
    ) => Promise<Transaction | void> | Transaction | void;

    onSelectTransaction?: (transaction: Transaction) => void;

    onDeleteTransaction: (id: string) => Promise<void> | void;
}

interface DeleteTarget {
    id: string;
    title: string;
}

const percentageChange = (
    current: number,
    previous: number
): number | null => {
    if (previous === 0) {
        return null;
    }
    return ((current - previous) / Math.abs(previous)) * 100;
};

export const TransactionPage: React.FC<TransactionPageProps> = ({
    transactions,
    loading = false,
    error = null,
    pageSize = 6,
    externalSearchQuery = "",
    onSearchChange,
    onAddTransaction,
    onUpdateTransaction,
    onSelectTransaction,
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
    const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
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

    const [editTarget, setEditTarget] = useState<Transaction | null>(null);
    const [drawerTransaction, setDrawerTransaction] =
        useState<Transaction | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(
        null
    );
    const [deleting, setDeleting] = useState(false);
    const [savingNotes, setSavingNotes] = useState(false);
    const [exporting, setExporting] = useState(false);

    // Transaction filters
    const {
        typeFilter,
        setTypeFilter,
        selectedCategory,
        setSelectedCategory,
        selectedMonth,
        selectedAccount,
        setSelectedAccount,
        selectedDateRange,
        customRangeStart,
        customRangeEnd,
        sortOption,
        setSortOption,
        tableSearch,
        setTableSearch,
        filterDialogOpen,
        toggleFilterDialog,
        closeFilterDialog,
        draftMonth,
        setDraftMonth,
        draftDateRange,
        setDraftDateRange,
        draftRangeStart,
        setDraftRangeStart,
        draftRangeEnd,
        setDraftRangeEnd,
        months,
        accounts,
        activeOtherFilterCount,
        activeFilterChips,
        hasActiveFilters,
        clearAllFilters,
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

    // Reset pagination whenever the filters change. Adjusting state during
    // render is React's recommended pattern for deriving from changed inputs.
    const filterSignature = useMemo(
        () =>
            JSON.stringify([
                typeFilter,
                selectedCategory,
                tableSearch,
                selectedMonth,
                selectedAccount,
                selectedDateRange,
                customRangeStart,
                customRangeEnd,
                sortOption,
                rowsPerPage,
            ]),
        [
            typeFilter,
            selectedCategory,
            tableSearch,
            selectedMonth,
            selectedAccount,
            selectedDateRange,
            customRangeStart,
            customRangeEnd,
            sortOption,
            rowsPerPage,
        ]
    );

    const [lastFilterSignature, setLastFilterSignature] =
        useState(filterSignature);

    if (filterSignature !== lastFilterSignature) {
        setLastFilterSignature(filterSignature);
        setCurrentPage(1);
    }

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredTransactions.length / rowsPerPage)
    );

    const safePage = Math.min(currentPage, totalPages);

    const paginatedTransactions = useMemo(() => {
        const start = (safePage - 1) * rowsPerPage;

        return filteredTransactions.slice(start, start + rowsPerPage);
    }, [filteredTransactions, safePage, rowsPerPage]);

    // The summary cards focus on the selected month, or the current month when
    // no month filter is active.
    const focusMonthStart = useMemo(() => {
        if (selectedMonth !== "all") {
            const timestamp = parseMonthYearTimestamp(selectedMonth);
            if (timestamp) {
                const parsed = new Date(timestamp);
                return new Date(parsed.getFullYear(), parsed.getMonth(), 1);
            }
        }
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    }, [selectedMonth]);

    const summary = useMemo(() => {
        const start = focusMonthStart;
        const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
        const previousStart = new Date(
            start.getFullYear(),
            start.getMonth() - 1,
            1
        );

        let income = 0;
        let expenses = 0;
        let previousIncome = 0;
        let previousExpenses = 0;

        for (const tx of activeTransactions) {
            if (tx.type === "transaction") continue;
            const date = parseDateToLocalDate(tx.date);
            if (!date) continue;
            const amount = Math.abs(tx.amount);

            if (date >= start && date < end) {
                if (tx.type === "income") income += amount;
                else expenses += amount;
            } else if (date >= previousStart && date < start) {
                if (tx.type === "income") previousIncome += amount;
                else previousExpenses += amount;
            }
        }

        return {
            totalIncome: income,
            totalExpenses: expenses,
            netSavings: income - expenses,
            comparison: {
                income: percentageChange(income, previousIncome),
                expense: percentageChange(expenses, previousExpenses),
                savings: percentageChange(
                    income - expenses,
                    previousIncome - previousExpenses
                ),
            },
        };
    }, [activeTransactions, focusMonthStart]);

    const { totalIncome, totalExpenses, netSavings, comparison } = summary;

    const focusMonthLabel = (() => {
        const label = selectedMonth !== "all" ? selectedMonth : getCurrentMonthLabel();
        const ts = parseMonthYearTimestamp(label);
        if (!ts) return label;
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            year: "numeric",
        }).format(new Date(ts));
    })();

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
                paginatedTransactions.every((tx) => next.has(tx.id));

            if (allSelected) {
                paginatedTransactions.forEach((tx) => next.delete(tx.id));
            } else {
                paginatedTransactions.forEach((tx) => next.add(tx.id));
            }

            return next;
        });
    }, [paginatedTransactions]);

    // Open the details drawer
    const handleViewTransaction = useCallback(
        (transaction: Transaction) => {
            onSelectTransaction?.(transaction);
            setDrawerTransaction(transaction);
        },
        [onSelectTransaction]
    );

    const handleViewFullPage = useCallback(
        (transaction: Transaction) => {
            setDrawerTransaction(null);
            navigate(`/transactions/${transaction.id}`, {
                state: { transaction },
            });
        },
        [navigate]
    );

    // Open add transaction modal
    const handleOpenAdd = useCallback((type: TransactionType = "expense") => {
        setAddModal({
            open: true,
            type,
            seed: null,
        });
    }, []);

    // Create transaction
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

    // Update an existing transaction
    const handleUpdateTransaction = useCallback(
        async (updated: Transaction) => {
            if (!onUpdateTransaction) {
                throw new Error("Editing is not available right now");
            }

            const result = await onUpdateTransaction(updated);
            const saved = result
                ? normalizeTransaction(result as RawTransaction)
                : updated;

            setDrawerTransaction((prev) =>
                prev && prev.id === saved.id ? saved : prev
            );
        },
        [onUpdateTransaction]
    );

    const handleSaveEdit = useCallback(
        async (
            payload: Omit<Transaction, "id">,
            existing?: Transaction
        ) => {
            if (!existing) return;

            const updated = normalizeTransaction({
                ...existing,
                ...payload,
                id: existing.id,
            } as RawTransaction);

            await handleUpdateTransaction(updated);
            setEditTarget(null);

            toast.success("Transaction updated", {
                description: `${updated.title} · ${formatSpacedINR(updated.amount)}`,
            });
        },
        [handleUpdateTransaction]
    );

    // Save notes from the details drawer
    const handleSaveNotes = useCallback(
        async (transaction: Transaction, notes: string) => {
            const trimmed = notes.trim();
            const updated: Transaction = {
                ...transaction,
                notes: trimmed ? trimmed : undefined,
            };

            setSavingNotes(true);
            try {
                await handleUpdateTransaction(updated);
                toast.success("Notes saved", {
                    id: "transaction-notes-saved",
                });
            } catch (err) {
                toast.error("Could not save notes", {
                    id: "transaction-notes-saved",
                    description:
                        err instanceof Error
                            ? err.message
                            : "Please try again.",
                });
            } finally {
                setSavingNotes(false);
            }
        },
        [handleUpdateTransaction]
    );

    const handleExport = useCallback(() => {
        if (filteredTransactions.length === 0) {
            toast.info("Nothing to export", {
                id: "transactions-export",
                description: "Adjust your filters to include some transactions.",
            });
            return;
        }

        setExporting(true);
        try {
            const count = exportTransactionsToCsv(
                filteredTransactions,
                `transactions-${toDateInputValue()}.csv`
            );

            toast.success(
                `Exported ${count} transaction${count === 1 ? "" : "s"}`,
                { id: "transactions-export" }
            );
        } finally {
            setExporting(false);
        }
    }, [filteredTransactions]);

    // Delete individual transaction
    const runDeleteTransaction = useCallback(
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

    const requestDelete = useCallback((transaction: Transaction) => {
        setDrawerTransaction(null);
        setDeleteTarget({ id: transaction.id, title: transaction.title });
    }, []);

    const requestDeleteById = useCallback(
        (id: string) => {
            const target = activeTransactions.find((tx) => tx.id === id);
            if (target) {
                requestDelete(target);
            } else {
                setDeleteTarget({ id, title: "This transaction" });
            }
        },
        [activeTransactions, requestDelete]
    );

    const confirmDelete = useCallback(async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await runDeleteTransaction(deleteTarget.id);
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    }, [deleteTarget, runDeleteTransaction]);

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
            setBulkConfirmOpen(false);
        }
    }, [validSelectedIds, bulkDeleting, onDeleteTransaction]);

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            {/* Page Header */}
            <TransactionPageHeader
                selectedCount={validSelectedIds.size}
                bulkDeleting={bulkDeleting}
                exporting={exporting}
                exportDisabled={filteredTransactions.length === 0}
                onBulkDelete={() => setBulkConfirmOpen(true)}
                onClearSelection={() => setSelectedIds(new Set())}
                onExport={handleExport}
                onAddTransaction={() => handleOpenAdd("expense")}
            />

            {/* Summary Cards */}
            <TransactionSummaryCards
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
                netSavings={netSavings}
                periodLabel={focusMonthLabel}
                incomeChange={comparison.income}
                expenseChange={comparison.expense}
                savingsChange={comparison.savings}
            />

            {/* Filters */}
            <TransactionFilters
                typeFilter={typeFilter}
                typeCounts={typeCounts}
                selectedCategory={selectedCategory}
                selectedAccount={selectedAccount}
                sortOption={sortOption}
                tableSearch={tableSearch}
                filterDialogOpen={filterDialogOpen}
                activeOtherFilterCount={activeOtherFilterCount}
                months={months}
                accounts={accounts}
                draftMonth={draftMonth}
                draftDateRange={draftDateRange}
                draftRangeStart={draftRangeStart}
                draftRangeEnd={draftRangeEnd}
                activeFilterChips={activeFilterChips}
                onTypeFilterChange={(value) => {
                    setTypeFilter(value);
                    setCurrentPage(1);
                }}
                onCategoryChange={(value) => {
                    setSelectedCategory(value);
                    setCurrentPage(1);
                }}
                onAccountChange={(value) => {
                    setSelectedAccount(value);
                    setCurrentPage(1);
                }}
                onSortChange={(value) => {
                    setSortOption(value);
                    setCurrentPage(1);
                }}
                onSearchChange={(value) => {
                    setTableSearch(value);
                    setCurrentPage(1);
                }}
                onToggleFilterDialog={toggleFilterDialog}
                onCloseFilterDialog={closeFilterDialog}
                onDraftMonthChange={setDraftMonth}
                onDraftDateRangeChange={setDraftDateRange}
                onDraftRangeStartChange={setDraftRangeStart}
                onDraftRangeEndChange={setDraftRangeEnd}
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
                onClearAllFilters={() => {
                    clearAllFilters();
                    setCurrentPage(1);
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
                onEditTransaction={setEditTarget}
                onDeleteTransaction={requestDeleteById}
                onClearFilters={
                    hasActiveFilters
                        ? () => {
                              clearAllFilters();
                              setCurrentPage(1);
                          }
                        : undefined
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
            {editTarget && (
                <TransactionFormModal
                    mode="edit"
                    initialTransaction={editTarget}
                    accounts={accounts}
                    defaultMonth={editTarget.month}
                    onClose={() => setEditTarget(null)}
                    onSave={handleSaveEdit}
                />
            )}

            {/* Details Drawer */}
            <TransactionDetailsDrawer
                key={drawerTransaction?.id ?? "closed"}
                transaction={drawerTransaction}
                savingNotes={savingNotes}
                onClose={() => setDrawerTransaction(null)}
                onEdit={(transaction) => {
                    setDrawerTransaction(null);
                    setEditTarget(transaction);
                }}
                onDelete={requestDeleteById}
                onSaveNotes={handleSaveNotes}
                onViewFull={handleViewFullPage}
            />

            {/* Delete confirmation */}
            {deleteTarget && (
                <ConfirmDeleteDialog
                    title={deleteTarget.title}
                    saving={deleting}
                    onCancel={() => setDeleteTarget(null)}
                    onConfirm={() => void confirmDelete()}
                />
            )}

            {/* Bulk delete confirmation */}
            {bulkConfirmOpen && (
                <ConfirmDeleteDialog
                    title={`${validSelectedIds.size} selected transaction${
                        validSelectedIds.size === 1 ? "" : "s"
                    }`}
                    saving={bulkDeleting}
                    onCancel={() => setBulkConfirmOpen(false)}
                    onConfirm={() => void handleBulkDelete()}
                />
            )}
        </div>
    );
};

export default TransactionPage;
