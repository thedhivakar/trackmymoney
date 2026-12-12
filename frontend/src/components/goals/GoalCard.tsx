import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { GoalContributionForm } from "./GoalContributionForm";
import {
    type FinancialGoal,
    formatSpacedINR,
    getGoalProgress,
} from "./goalsUtils";

export interface GoalCardProps {
    goal: FinancialGoal;
    onStartEdit: () => void;
    onRemove: () => void;
    onContribute: (amount: number) => boolean;
}

const GoalContributionAction: React.FC<{
    onContribute: (amount: number) => boolean;
}> = ({ onContribute }) => {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) return;
        const handleOutside = (event: MouseEvent) => {
            if (
                wrapperRef.current &&
                !wrapperRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, [open]);

    const handleContribute = useCallback(
        (amount: number) => {
            const saved = onContribute(amount);
            if (saved) {
                setOpen(false);
            }
            return saved;
        },
        [onContribute]
    );

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Add contribution"
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3 text-[11px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
            >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
            </button>
        );
    }

    return (
        <div ref={wrapperRef} className="flex items-center gap-1.5">
            <GoalContributionForm onContribute={handleContribute} />
            <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-8 cursor-pointer rounded-lg px-2 text-[11px] font-medium text-stone-500 transition hover:bg-stone-100 hover:text-stone-700"
            >
                Cancel
            </button>
        </div>
    );
};

export const GoalCard: React.FC<GoalCardProps> = ({
    goal,
    onStartEdit,
    onRemove,
    onContribute,
}) => {
    const { percent, remaining } = getGoalProgress(goal);

    return (
        <div className="space-y-4 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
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
                        title={`Edit ${goal.title}`}
                        aria-label={`Edit ${goal.title}`}
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={onRemove}
                        title={`Remove ${goal.title}`}
                        aria-label={`Remove ${goal.title}`}
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8]"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                <div
                    className="h-full rounded-full bg-[#9A6B0A] transition-all duration-300"
                    style={{ width: `${percent}%` }}
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11.5px] tabular-nums text-[#78716C]">
                    Remaining: {formatSpacedINR(remaining)}
                </span>
                <GoalContributionAction onContribute={onContribute} />
            </div>
        </div>
    );
};

export default GoalCard;
