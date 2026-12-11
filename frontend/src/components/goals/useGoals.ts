import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    type FinancialGoal,
    type GoalDraft,
    formatSpacedINR,
    loadGoals,
    persistGoals,
} from "./goalsUtils";

export function useGoals(storageKey: string) {
    const [goals, setGoals] = useState<FinancialGoal[]>(() =>
        loadGoals(storageKey)
    );
    const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

    useEffect(() => {
        const error = persistGoals(storageKey, goals);
        if (error) {
            toast.error("Could not save goals", {
                id: "goals-storage-error",
                description: error,
            });
        }
    }, [goals, storageKey]);

    const startEdit = useCallback((goal: FinancialGoal) => {
        setEditingGoalId(goal.id);
    }, []);

    const cancelEdit = useCallback(() => {
        setEditingGoalId(null);
    }, []);

    const createGoal = useCallback((draft: GoalDraft): boolean => {
        const cleanTitle = draft.title.trim();

        if (!cleanTitle) {
            toast.error("Goal name required", {
                description: "Enter a name for your goal.",
            });
            return false;
        }
        if (!Number.isFinite(draft.targetAmount) || draft.targetAmount <= 0) {
            toast.error("Invalid target amount", {
                description: "Target amount must be greater than zero.",
            });
            return false;
        }

        const newGoal: FinancialGoal = {
            id: `goal-${Date.now()}`,
            title: cleanTitle,
            targetAmount: Math.round(draft.targetAmount),
            savedAmount: Math.max(
                0,
                Math.round(
                    Number.isFinite(draft.savedAmount) ? draft.savedAmount : 0
                )
            ),
        };

        setGoals((prev) => [newGoal, ...prev]);
        toast.success("Goal created", {
            description: `${newGoal.title} · ${formatSpacedINR(newGoal.targetAmount)} target`,
        });
        return true;
    }, []);

    const updateGoal = useCallback(
        (goalId: string, draft: GoalDraft): boolean => {
            const cleanTitle = draft.title.trim();

            if (!cleanTitle) {
                toast.error("Goal name required", {
                    description: "Enter a name for your goal.",
                });
                return false;
            }
            if (
                !Number.isFinite(draft.targetAmount) ||
                draft.targetAmount <= 0
            ) {
                toast.error("Invalid target amount", {
                    description: "Target amount must be greater than zero.",
                });
                return false;
            }
            if (!Number.isFinite(draft.savedAmount) || draft.savedAmount < 0) {
                toast.error("Invalid saved amount", {
                    description: "Saved amount cannot be negative.",
                });
                return false;
            }

            setGoals((prev) =>
                prev.map((goal) =>
                    goal.id === goalId
                        ? {
                              ...goal,
                              title: cleanTitle,
                              targetAmount: Math.round(draft.targetAmount),
                              savedAmount: Math.round(draft.savedAmount),
                          }
                        : goal
                )
            );
            setEditingGoalId(null);
            toast.success("Goal updated", { description: cleanTitle });
            return true;
        },
        []
    );

    const removeGoal = useCallback(
        (goalId: string) => {
            const goal = goals.find((item) => item.id === goalId);
            setGoals((prev) => prev.filter((item) => item.id !== goalId));
            setEditingGoalId((prev) => (prev === goalId ? null : prev));
            toast.success("Goal removed", {
                description: goal?.title ?? "The goal has been deleted.",
            });
        },
        [goals]
    );

    const contribute = useCallback(
        (goalId: string, amount: number): boolean => {
            if (!Number.isFinite(amount) || amount <= 0) {
                toast.error("Invalid contribution", {
                    description: "Enter an amount greater than zero.",
                });
                return false;
            }

            const goal = goals.find((item) => item.id === goalId);
            if (!goal) return false;

            setGoals((prev) =>
                prev.map((item) =>
                    item.id === goalId
                        ? {
                              ...item,
                              savedAmount: Math.max(
                                  0,
                                  Math.round(item.savedAmount + amount)
                              ),
                          }
                        : item
                )
            );
            toast.success(`Added ${formatSpacedINR(amount)}`, {
                description: `Now saving toward ${goal.title}.`,
            });
            return true;
        },
        [goals]
    );

    return {
        goals,
        editingGoalId,
        startEdit,
        cancelEdit,
        createGoal,
        updateGoal,
        removeGoal,
        contribute,
    };
}
