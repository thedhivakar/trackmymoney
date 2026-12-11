import React, { useState } from "react";
import { AddGoalForm } from "../components/goals/AddGoalForm";
import { GoalCard } from "../components/goals/GoalCard";
import { GoalsEmptyState } from "../components/goals/GoalsEmptyState";
import { GoalsHeader } from "../components/goals/GoalsHeader";
import { DEFAULT_GOALS_STORAGE_KEY } from "../components/goals/goalsUtils";
import { useGoals } from "../components/goals/useGoals";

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

    return (
        <div className="font-inter space-y-6 p-6 text-stone-900 sm:p-8">
            <GoalsHeader
                adding={showAddForm}
                onToggleAdd={() => setShowAddForm((prev) => !prev)}
            />

            {showAddForm && <AddGoalForm onCreate={createGoal} />}

            {goals.length === 0 ? (
                <GoalsEmptyState />
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {goals.map((goal) => (
                        <GoalCard
                            key={goal.id}
                            goal={goal}
                            isEditing={editingGoalId === goal.id}
                            onStartEdit={() => startEdit(goal)}
                            onCancelEdit={cancelEdit}
                            onSaveEdit={(draft) => updateGoal(goal.id, draft)}
                            onRemove={() => removeGoal(goal.id)}
                            onContribute={(amount) =>
                                contribute(goal.id, amount)
                            }
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default GoalsPage;
