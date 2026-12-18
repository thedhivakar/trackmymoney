import React, { useMemo, useState } from "react";
import { Pencil, Plus, Sparkles, Target, TrendingUp, Wallet } from "lucide-react";
import { AddGoalForm } from "../components/goals/AddGoalForm";
import { GoalCard } from "../components/goals/GoalCard";
import { GoalEditForm } from "../components/goals/GoalEditForm";
import { GoalsEmptyState } from "../components/goals/GoalsEmptyState";
import {
    DEFAULT_GOALS_STORAGE_KEY,
    formatSpacedINR,
    getGoalSummary,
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

    const editingGoal = useMemo(
        () => goals.find((goal) => goal.id === editingGoalId) ?? null,
        [goals, editingGoalId]
    );
    const summary = useMemo(() => getGoalSummary(goals), [goals]);

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E7DFC8] bg-gradient-to-br from-[#FFF9E8] via-white to-[#F7F3EA] p-5 shadow-2xs sm:p-6">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#F4E3B2]/60 blur-3xl"
                />
                <div className="relative flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-white/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A6B0A]">
                            <Sparkles className="h-3 w-3" />
                            Savings goals
                        </span>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#1C1917]">
                            Build what matters, one goal at a time
                        </h1>
                        <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[#78716C] sm:text-sm">
                            Set clear targets, track progress, and keep your savings moving in the right direction.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#9A6B0A] px-4 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(154,107,10,0.22)] transition hover:bg-[#825806]"
                    >
                        <Plus className="h-4 w-4" />
                        New goal
                    </button>
                </div>

                <div className="relative mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Total saved</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#E4F1EA] text-[#0B4F3A]">
                                <Wallet className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(summary.totalSaved)}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                            {summary.overallPercent}% of all targets
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Target amount</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                <Target className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(summary.totalTarget)}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                            Across {summary.totalGoals} goal{summary.totalGoals === 1 ? "" : "s"}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Still to save</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#FBEAE8] text-[#A3201A]">
                                <TrendingUp className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {formatSpacedINR(summary.remaining)}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                            Remaining to reach targets
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/85 p-4 backdrop-blur">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[10.5px] font-medium text-[#78716C]">Completed</p>
                            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#EFECE4] text-[#736E5E]">
                                <Sparkles className="h-4 w-4" />
                            </span>
                        </div>
                        <p className="mt-2 text-lg font-bold tabular-nums text-[#1C1917]">
                            {summary.achievedCount}
                        </p>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                            {summary.inProgressCount} still in progress
                        </p>
                    </div>
                </div>
            </div>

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
