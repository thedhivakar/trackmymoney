import React, { useMemo, useState } from "react";
import { Pencil, Wallet } from "lucide-react";
import type { Transaction, TransactionCategory } from "../types/finance";
import { AddBudgetForm } from "../components/budgets/AddBudgetForm";
import { BudgetEditForm } from "../components/budgets/BudgetEditForm";
import { BudgetStatCards } from "../components/budgets/BudgetStatCards";
import { BudgetTable, type BudgetTableRow } from "../components/budgets/BudgetTable";
import { BudgetsEmptyState } from "../components/budgets/BudgetsEmptyState";
import { BudgetUnbudgeted } from "../components/budgets/BudgetUnbudgeted";
import { BudgetsHeader } from "../components/budgets/BudgetsHeader";
import {
    BUDGETABLE_CATEGORIES,
    DEFAULT_BUDGETS_STORAGE_KEY,
    getBudgetProgress,
    getBudgetStats,
    getCurrentMonthLabel,
    getMonthlySpendingByCategory,
    getUnbudgetedSpending,
} from "../components/budgets/budgetsUtils";
import { useBudgets } from "../components/budgets/useBudgets";
import { FormModal } from "../components/ui/FormModal";

export interface BudgetsPageProps {
    transactions: Transaction[];
    storageKey?: string;
}

export const BudgetsPage: React.FC<BudgetsPageProps> = ({
    transactions,
    storageKey = DEFAULT_BUDGETS_STORAGE_KEY,
}) => {
    const {
        budgets,
        editingBudgetId,
        startEdit,
        cancelEdit,
        createBudget,
        updateBudget,
        removeBudget,
    } = useBudgets(storageKey);

    const [showAddForm, setShowAddForm] = useState(false);
    const [suggestedCategory, setSuggestedCategory] =
        useState<TransactionCategory | null>(null);
    const [pageSize, setPageSize] = useState(10);
    const [page, setPage] = useState(1);

    const spending = useMemo(
        () => getMonthlySpendingByCategory(transactions),
        [transactions]
    );
    const stats = useMemo(
        () => getBudgetStats(budgets, spending),
        [budgets, spending]
    );
    const unbudgeted = useMemo(
        () => getUnbudgetedSpending(budgets, spending),
        [budgets, spending]
    );

    const tableRows = useMemo<BudgetTableRow[]>(
        () =>
            budgets.map((budget) => {
                const spent = spending.get(budget.category) ?? 0;
                return {
                    budget,
                    spent,
                    progress: getBudgetProgress(budget, spent),
                };
            }),
        [budgets, spending]
    );

    const visibleRows = tableRows;

    const totalPages = Math.max(1, Math.ceil(visibleRows.length / pageSize));
    const currentPage = Math.min(page, totalPages);

    const pageRows = useMemo(
        () =>
            visibleRows.slice(
                (currentPage - 1) * pageSize,
                (currentPage - 1) * pageSize + pageSize
            ),
        [visibleRows, currentPage, pageSize]
    );

    const budgetedCategories = useMemo(
        () => new Set(budgets.map((budget) => budget.category)),
        [budgets]
    );
    const availableCategories = useMemo(
        () =>
            BUDGETABLE_CATEGORIES.filter(
                (category) => !budgetedCategories.has(category)
            ),
        [budgetedCategories]
    );
    const editingBudget = useMemo(
        () =>
            budgets.find((budget) => budget.id === editingBudgetId) ?? null,
        [budgets, editingBudgetId]
    );

    const closeAddForm = () => {
        setShowAddForm(false);
        setSuggestedCategory(null);
    };

    const handleQuickAdd = (category: TransactionCategory) => {
        setSuggestedCategory(category);
        setShowAddForm(true);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <BudgetsHeader onAdd={() => setShowAddForm(true)} />

            <BudgetStatCards stats={stats} monthLabel={getCurrentMonthLabel()} />

            {budgets.length === 0 ? (
                <BudgetsEmptyState />
            ) : (
                <BudgetTable
                    rows={pageRows}
                    filteredCount={visibleRows.length}
                    pageSize={pageSize}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onStartEdit={startEdit}
                    onRemove={(budget) => removeBudget(budget.id)}
                    onPageChange={setPage}
                    onPageSizeChange={handlePageSizeChange}
                />
            )}

            <BudgetUnbudgeted items={unbudgeted} onQuickAdd={handleQuickAdd} />

            <FormModal
                open={showAddForm}
                title="Add budget"
                subtitle={
                    suggestedCategory
                        ? `Set a monthly limit for ${suggestedCategory}.`
                        : "Set a monthly limit for a category."
                }
                icon={<Wallet className="h-5 w-5" />}
                onClose={closeAddForm}
            >
                <AddBudgetForm
                    key={suggestedCategory ?? "new-budget"}
                    availableCategories={availableCategories}
                    defaultCategory={suggestedCategory ?? undefined}
                    onCreate={(draft) => {
                        const created = createBudget(draft);
                        if (created) closeAddForm();
                        return created;
                    }}
                    onCancel={closeAddForm}
                />
            </FormModal>

            <FormModal
                open={Boolean(editingBudget)}
                title="Edit budget"
                subtitle={
                    editingBudget
                        ? `Update the limit for ${editingBudget.category}.`
                        : undefined
                }
                icon={<Pencil className="h-5 w-5" />}
                onClose={cancelEdit}
            >
                {editingBudget && (
                    <BudgetEditForm
                        key={editingBudget.id}
                        budget={editingBudget}
                        onCancel={cancelEdit}
                        onSubmit={(draft) =>
                            updateBudget(editingBudget.id, draft)
                        }
                    />
                )}
            </FormModal>
        </div>
    );
};

export default BudgetsPage;
