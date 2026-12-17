import React, { useMemo, useState } from "react";
import { Pencil, Target } from "lucide-react";
import { AddGoalForm } from "../components/goals/AddGoalForm";
import { GoalCard } from "../components/goals/GoalCard";
import { GoalEditForm } from "../components/goals/GoalEditForm";
import { GoalsEmptyState } from "../components/goals/GoalsEmptyState";
import { GoalsHeader } from "../components/goals/GoalsHeader";
import { DEFAULT_GOALS_STORAGE_KEY } from "../components/goals/goalsUtils";
import { useGoals } from "../components/goals/useGoals";
import { FormModal } from "../components/ui/FormModal";

export type { FinancialGoal } from "../components/goals/goalsUtils";

export interface GoalsPageProps {
    storageKey?: string;
}

export const GoalsPage: React.FC<GoalsPageProps> = ({
    storageKey = DEFAULT_GOALS_STORAGE_KEY,
}) => {
    const {
        goals,
        editingGoalId,
        startEdit,
        cancelEdit,
        createGoal,
        updateGoal,
        removeGoal,
        contribute,
    } = useGoals(storageKey);

    const [showAddForm, setShowAddForm] = useState(false);

    const editingGoal = useMemo(
        () => goals.find((goal) => goal.id === editingGoalId) ?? null,
        [goals, editingGoalId]
    );

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <GoalsHeader onAdd={() => setShowAddForm(true)} />

            {goals.length === 0 ? (
                <GoalsEmptyState onAdd={() => setShowAddForm(true)} />
            ) : (
                <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-3">
                    {goals.map((goal) => (
                        <GoalCard
                            key={goal.id}
                            goal={goal}
                            onStartEdit={() => startEdit(goal)}
                            onRemove={() => removeGoal(goal.id)}
                            onContribute={(amount) =>
                                contribute(goal.id, amount)
                            }
                        />
                    ))}
                </div>
            )}

            <FormModal
                open={showAddForm}
                title="Add goal"
                subtitle="Create a saving target and start tracking progress."
                icon={<Target className="h-5 w-5" />}
                onClose={() => setShowAddForm(false)}
            >
                <AddGoalForm
                    onCreate={(draft) => {
                        const created = createGoal(draft);
                        if (created) setShowAddForm(false);
                        return created;
                    }}
                    onCancel={() => setShowAddForm(false)}
                />
            </FormModal>

            <FormModal
                open={Boolean(editingGoal)}
                title="Edit goal"
                subtitle={
                    editingGoal
                        ? `Update the target and progress for ${editingGoal.title}.`
                        : undefined
                }
                icon={<Pencil className="h-5 w-5" />}
                onClose={cancelEdit}
            >
                {editingGoal && (
                    <GoalEditForm
                        key={editingGoal.id}
                        goal={editingGoal}
                        onCancel={cancelEdit}
                        onSubmit={(draft) => updateGoal(editingGoal.id, draft)}
                    />
                )}
            </FormModal>
        </div>
    );
};

export default GoalsPage;
