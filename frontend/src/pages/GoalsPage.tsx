import React, { useMemo, useState } from "react";
import { Pencil, Search, Target } from "lucide-react";
import { AddGoalForm } from "../components/goals/AddGoalForm";
import { GoalCard } from "../components/goals/GoalCard";
import { GoalEditForm } from "../components/goals/GoalEditForm";
import { GoalFilterBar } from "../components/goals/GoalFilterBar";
import { GoalSummaryCards } from "../components/goals/GoalSummaryCards";
import { GoalsEmptyState } from "../components/goals/GoalsEmptyState";
import { GoalsHeader } from "../components/goals/GoalsHeader";
import {
    DEFAULT_GOALS_STORAGE_KEY,
    type GoalFilter,
    getGoalSummary,
    isGoalAchieved,
    matchesGoalFilter,
} from "../components/goals/goalsUtils";
import { useGoals } from "../components/goals/useGoals";
import { CardPagination } from "../components/ui/CardPagination";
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
    const [query, setQuery] = useState("");
    const [pageSize, setPageSize] = useState(6);
    const [page, setPage] = useState(1);

    const summary = useMemo(() => getGoalSummary(goals), [goals]);

    const counts = useMemo(
        () => ({
            all: goals.length,
            "in-progress": goals.filter((goal) => !isGoalAchieved(goal)).length,
            achieved: goals.filter(isGoalAchieved).length,
        }),
        [goals]
    );

    const normalizedQuery = query.trim().toLowerCase();

    const visibleGoals = useMemo(
        () =>
            goals.filter((goal) => {
                if (!matchesGoalFilter(goal, filter)) return false;
                if (!normalizedQuery) return true;
                return goal.title.toLowerCase().includes(normalizedQuery);
            }),
        [goals, filter, normalizedQuery]
    );

    const totalPages = Math.max(1, Math.ceil(visibleGoals.length / pageSize));
    const currentPage = Math.min(page, totalPages);

    const pageGoals = useMemo(
        () =>
            visibleGoals.slice(
                (currentPage - 1) * pageSize,
                (currentPage - 1) * pageSize + pageSize
            ),
        [visibleGoals, currentPage, pageSize]
    );

    const editingGoal = useMemo(
        () => goals.find((goal) => goal.id === editingGoalId) ?? null,
        [goals, editingGoalId]
    );

    const emptyFilterMessage = normalizedQuery
        ? "No goals match your search. Try a different title."
        : filter === "achieved"
          ? "No goals reached yet. Keep contributing — the first completion is closer than it looks."
          : "Every goal in this list is complete. Add a new goal to keep the momentum going.";

    const handleFilterChange = (next: GoalFilter) => {
        setFilter(next);
        setPage(1);
    };

    const handleQueryChange = (value: string) => {
        setQuery(value);
        setPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    const clearFilters = () => {
        setFilter("all");
        setQuery("");
        setPage(1);
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <GoalsHeader onAdd={() => setShowAddForm(true)} />

            {goals.length === 0 ? (
                <GoalsEmptyState onAdd={() => setShowAddForm(true)} />
            ) : (
                <>
                    <GoalSummaryCards summary={summary} />

                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        <GoalFilterBar
                            value={filter}
                            onChange={handleFilterChange}
                            counts={counts}
                            visibleCount={visibleGoals.length}
                            totalCount={goals.length}
                        />

                        <div className="relative w-full sm:w-auto">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
                            <input
                                type="text"
                                value={query}
                                onChange={(event) =>
                                    handleQueryChange(event.target.value)
                                }
                                placeholder="Search goals..."
                                className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-3 pl-8 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none sm:w-48"
                            />
                        </div>
                    </div>

                    {visibleGoals.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D9D2C4] bg-white px-6 py-10 text-center">
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                <Target className="h-5 w-5" />
                            </span>
                            <p className="max-w-sm text-xs leading-relaxed text-[#78716C]">
                                {emptyFilterMessage}
                            </p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3.5 text-[11px] font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                            >
                                View all goals
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-3">
                                {pageGoals.map((goal) => (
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

                            <CardPagination
                                filteredCount={visibleGoals.length}
                                pageSize={pageSize}
                                currentPage={currentPage}
                                totalPages={totalPages}
                                entityLabel="goals"
                                onPageChange={setPage}
                                onPageSizeChange={handlePageSizeChange}
                            />
                        </>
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
