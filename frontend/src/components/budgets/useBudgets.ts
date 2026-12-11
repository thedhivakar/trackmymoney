import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    DEFAULT_BUDGETS_STORAGE_KEY,
    type Budget,
    type BudgetDraft,
    createBudgetId,
    formatSpacedINR,
    loadBudgets,
    persistBudgets,
} from "./budgetsUtils";

export function useBudgets(
    storageKey: string = DEFAULT_BUDGETS_STORAGE_KEY
) {
    const [budgets, setBudgets] = useState<Budget[]>(() =>
        loadBudgets(storageKey)
    );
    const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);

    useEffect(() => {
        const error = persistBudgets(storageKey, budgets);
        if (error) {
            toast.error("Could not save budgets", {
                id: "budgets-storage-error",
                description: error,
            });
        }
    }, [budgets, storageKey]);

    const startEdit = useCallback((budget: Budget) => {
        setEditingBudgetId(budget.id);
    }, []);

    const cancelEdit = useCallback(() => {
        setEditingBudgetId(null);
    }, []);

    const createBudget = useCallback(
        (draft: BudgetDraft): boolean => {
            const limit = Math.round(Number(draft.limit));

            if (!Number.isFinite(limit) || limit <= 0) {
                toast.error("Invalid budget limit", {
                    description: "Enter a monthly limit greater than zero.",
                });
                return false;
            }

            if (
                budgets.some((budget) => budget.category === draft.category)
            ) {
                toast.error("Budget already exists", {
                    description: `You already have a budget for ${draft.category}.`,
                });
                return false;
            }

            const newBudget: Budget = {
                id: createBudgetId(draft.category),
                category: draft.category,
                limit,
            };

            setBudgets((prev) => [newBudget, ...prev]);
            toast.success("Budget created", {
                description: `${newBudget.category} · ${formatSpacedINR(
                    newBudget.limit
                )} / month`,
            });
            return true;
        },
        [budgets]
    );

    const updateBudget = useCallback(
        (budgetId: string, draft: BudgetDraft): boolean => {
            const limit = Math.round(Number(draft.limit));

            if (!Number.isFinite(limit) || limit <= 0) {
                toast.error("Invalid budget limit", {
                    description: "Enter a monthly limit greater than zero.",
                });
                return false;
            }

            if (
                budgets.some(
                    (budget) =>
                        budget.id !== budgetId &&
                        budget.category === draft.category
                )
            ) {
                toast.error("Budget already exists", {
                    description: `You already have a budget for ${draft.category}.`,
                });
                return false;
            }

            setBudgets((prev) =>
                prev.map((budget) =>
                    budget.id === budgetId
                        ? {
                              ...budget,
                              category: draft.category,
                              limit,
                          }
                        : budget
                )
            );
            setEditingBudgetId(null);
            toast.success("Budget updated", {
                description: `${draft.category} · ${formatSpacedINR(limit)} / month`,
            });
            return true;
        },
        [budgets]
    );

    const removeBudget = useCallback(
        (budgetId: string) => {
            const budget = budgets.find((item) => item.id === budgetId);
            setBudgets((prev) =>
                prev.filter((item) => item.id !== budgetId)
            );
            setEditingBudgetId((prev) =>
                prev === budgetId ? null : prev
            );
            toast.success("Budget removed", {
                description: budget
                    ? `${budget.category} budget deleted.`
                    : "The budget has been deleted.",
            });
        },
        [budgets]
    );

    return {
        budgets,
        editingBudgetId,
        startEdit,
        cancelEdit,
        createBudget,
        updateBudget,
        removeBudget,
    };
}
