import React, { useMemo, useState } from "react";
import type { Transaction, TransactionCategory } from "../types/finance";
import { AddBudgetForm } from "../components/budgets/AddBudgetForm";
import { BudgetCard } from "../components/budgets/BudgetCard";
import { BudgetStatCards } from "../components/budgets/BudgetStatCards";
import { BudgetsEmptyState } from "../components/budgets/BudgetsEmptyState";
import { BudgetUnbudgeted } from "../components/budgets/BudgetUnbudgeted";
import { BudgetsHeader } from "../components/budgets/BudgetsHeader";
import {
    BUDGETABLE_CATEGORIES,
    DEFAULT_BUDGETS_STORAGE_KEY,
    getBudgetStats,
    getCurrentMonthLabel,
    getMonthlySpendingByCategory,
    getUnbudgetedSpending,
} from "../components/budgets/budgetsUtils";
import { useBudgets } from "../components/budgets/useBudgets";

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

    const budgetedCategories = useMemo(
        () =>
            new Set(budgets.map((budget) => budget.category)),
        [budgets]
    );
    const availableCategories = useMemo(
        () =>
            BUDGETABLE_CATEGORIES.filter(
                (category) => !budgetedCategories.has(category)
            ),
        [budgetedCategories]
    );

    const closeAddForm = () => {
        setShowAddForm(false);
        setSuggestedCategory(null);
    };

    const handleQuickAdd = (category: TransactionCategory) => {
        setSuggestedCategory(category);
        setShowAddForm(true);
    };

    return (
        <div className="font-inter space-y-5 p-6 text-stone-900 sm:p-8">
            <BudgetsHeader
                adding={showAddForm}
                onToggleAdd={() => {
                    if (showAddForm) closeAddForm();
                    else setShowAddForm(true);
                }}
            />

            <BudgetStatCards stats={stats} monthLabel={getCurrentMonthLabel()} />

            {showAddForm && (
                <AddBudgetForm
                    key={suggestedCategory ?? "new-budget"}
                    availableCategories={availableCategories}
                    defaultCategory={suggestedCategory ?? undefined}
                    onCreate={(draft) => {
                        const created = createBudget(draft);
                        if (created) closeAddForm();
                        return created;
                    }}
                />
            )}

            {budgets.length === 0 ? (
                <BudgetsEmptyState />
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {budgets.map((budget) => (
                        <BudgetCard
                            key={budget.id}
                            budget={budget}
                            spent={spending.get(budget.category) ?? 0}
                            isEditing={editingBudgetId === budget.id}
                            onStartEdit={() => startEdit(budget)}
                            onCancelEdit={cancelEdit}
                            onSaveEdit={(draft) =>
                                updateBudget(budget.id, draft)
                            }
                            onRemove={() => removeBudget(budget.id)}
                        />
                    ))}
                </div>
            )}

            <BudgetUnbudgeted
                items={unbudgeted}
                onQuickAdd={handleQuickAdd}
            />
        </div>
    );
};

export default BudgetsPage;
