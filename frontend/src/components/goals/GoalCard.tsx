import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { GoalContributionForm } from "./GoalContributionForm";
import { GoalEditForm } from "./GoalEditForm";
import {
    type FinancialGoal,
    type GoalDraft,
    formatSpacedINR,
    getGoalProgress,
} from "./goalsUtils";

export interface GoalCardProps {
    goal: FinancialGoal;
    isEditing: boolean;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: (draft: GoalDraft) => boolean;
    onRemove: () => void;
    onContribute: (amount: number) => boolean;
}

export const GoalCard: React.FC<GoalCardProps> = ({
    goal,
    isEditing,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onRemove,
    onContribute,
}) => {
    const { percent, remaining } = getGoalProgress(goal);

    return (
        <div className="space-y-4 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            {isEditing ? (
                <GoalEditForm
                    goal={goal}
                    onCancel={onCancelEdit}
                    onSubmit={onSaveEdit}
                />
            ) : (
                <>
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-[#1C1917]">
                                {goal.title}
                            </h2>
                            <p className="mt-0.5 text-[11.5px] tabular-nums text-[#78716C]">
                                {formatSpacedINR(goal.savedAmount)} saved of{" "}
                                {formatSpacedINR(goal.targetAmount)} ({percent}%)
                            </p>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={onStartEdit}
                                aria-label={`Edit ${goal.title}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                            >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
                            </button>
                            <button
                                type="button"
                                onClick={onRemove}
                                aria-label={`Remove ${goal.title}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#C8372D] transition hover:bg-[#FCEAEA]"
                            >
                                <Trash2 className="h-3 w-3" />
                                <span>Remove</span>
                            </button>
                        </div>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                        <div
                            className="h-full rounded-full bg-[#9A6B0A] transition-all duration-300"
                            style={{ width: `${percent}%` }}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11.5px] tabular-nums text-[#78716C]">
                            Remaining: {formatSpacedINR(remaining)}
                        </span>
                        <GoalContributionForm onContribute={onContribute} />
                    </div>
                </>
            )}
        </div>
    );
};

export default GoalCard;
