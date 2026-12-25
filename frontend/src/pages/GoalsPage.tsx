import React, { useMemo, useState } from "react";
import { Pencil, Target } from "lucide-react";
import { AddGoalForm } from "../components/goals/AddGoalForm";
import { GoalCard } from "../components/goals/GoalCard";
import { GoalEditForm } from "../components/goals/GoalEditForm";
import { GoalFilterBar } from "../components/goals/GoalFilterBar";
import { GoalsEmptyState } from "../components/goals/GoalsEmptyState";
import { GoalsHeader } from "../components/goals/GoalsHeader";
import {
    DEFAULT_GOALS_STORAGE_KEY,
    getGoalSummary,
    matchesGoalFilter,
    type GoalFilter,
} from "../components/goals/goalsUtils";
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
    const [filter, setFilter] = useState<GoalFilter>("all");
    const editingGoal = useMemo(
        () => goals.find((goal) => goal.id === editingGoalId) ?? null,
        [goals, editingGoalId]
    );
    const summary = useMemo(() => getGoalSummary(goals), [goals]);
    const counts = useMemo<Record<GoalFilter, number>>(
        () => ({
            all: goals.length,
            "in-progress": summary.inProgressCount,
            achieved: summary.achievedCount,
        }),
        [goals.length, summary]
    );
    const visibleGoals = useMemo(
        () => goals.filter((goal) => matchesGoalFilter(goal, filter)),
        [goals, filter]
    );

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <GoalsHeader onAdd={() => setShowAddForm(true)} />

            {goals.length === 0 ? (
                <GoalsEmptyState onAdd={() => setShowAddForm(true)} />
            ) : (
                <>
                    <GoalFilterBar
                        value={filter}
                        onChange={setFilter}
                        counts={counts}
                        visibleCount={visibleGoals.length}
                        totalCount={goals.length}
                    />

                    {visibleGoals.length === 0 ? (
                        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6 text-center text-xs text-[#78716C]">
                            No {filter === "achieved" ? "complete" : "in-progress"} goals yet.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {visibleGoals.map((goal) => (
                                <GoalCard
                                    key={goal.id}
                                    goal={goal}
                                    onStartEdit={() => startEdit(goal)}
                                    onRemove={() => removeGoal(goal.id)}
                                    onContribute={(amount) => contribute(goal.id, amount)}
                                />
                            ))}
                        </div>
                    )}
                </>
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
                subtitle={editingGoal ? `Update the target and progress for ${editingGoal.title}.` : undefined}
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
