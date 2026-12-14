import React, { useEffect, useRef, useState } from "react";
import { Pencil, Plus, Target, Trash2, Trophy, X } from "lucide-react";
import { GoalContributionForm } from "./GoalContributionForm";
import {
    type FinancialGoal,
    formatSpacedINR,
    getGoalProgress,
    isGoalAchieved,
} from "./goalsUtils";

export interface GoalCardProps {
    goal: FinancialGoal;
    onStartEdit: () => void;
    onRemove: () => void;
    onContribute: (amount: number) => boolean;
}

const getStatusMeta = (achieved: boolean, percent: number) => {
    if (achieved) {
        return {
            label: "Goal reached",
            badge: "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]",
            bar: "bg-[#0B4F3A]",
            iconBox: "bg-[#E4F1EA] text-[#0B4F3A]",
            hint: "Completed — every rupee of this target is saved.",
        };
    }

    if (percent >= 75) {
        return {
            label: "Almost there",
            badge: "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]",
            bar: "bg-[#B07D12]",
            iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
            hint: "You are close — a little more will finish this goal.",
        };
    }

    return {
        label: "In progress",
        badge: "border-[#EAE5DA] bg-[#FAF8F3] text-[#78716C]",
        bar: "bg-[#C08A0B]",
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        hint: "Add a contribution whenever you save toward this goal.",
    };
};

export const GoalCard: React.FC<GoalCardProps> = ({
    goal,
    onStartEdit,
    onRemove,
    onContribute,
}) => {
    const { percent, remaining } = getGoalProgress(goal);
    const achieved = isGoalAchieved(goal);
    const status = getStatusMeta(achieved, percent);
    const [contributing, setContributing] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!contributing) return;

        const handleOutside = (event: MouseEvent) => {
            if (
                wrapperRef.current &&
                !wrapperRef.current.contains(event.target as Node)
            ) {
                setContributing(false);
            }
        };
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setContributing(false);
        };

        document.addEventListener("mousedown", handleOutside);
        window.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            window.removeEventListener("keydown", handleKey);
        };
    }, [contributing]);

    const handleContribute = (amount: number) => {
        const saved = onContribute(amount);
        if (saved) setContributing(false);
        return saved;
    };

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D9D2C4] hover:shadow-lg">
            <div
                aria-hidden="true"
                className={`h-1 w-full ${achieved ? "bg-[#0B4F3A]" : "bg-gradient-to-r from-[#9A6B0A] to-[#E2BE63]"}`}
            />

            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-3">
                        <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${status.iconBox}`}
                        >
                            {achieved ? (
                                <Trophy className="h-5 w-5" />
                            ) : (
                                <Target className="h-5 w-5" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-semibold text-[#1C1917]">
                                {goal.title}
                            </h2>
                            <span
                                className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${status.badge}`}
                            >
                                {status.label}
                            </span>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={onStartEdit}
                            title={`Edit ${goal.title}`}
                            aria-label={`Edit ${goal.title}`}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={onRemove}
                            title={`Remove ${goal.title}`}
                            aria-label={`Remove ${goal.title}`}
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8]"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>

                <div className="mt-4 rounded-2xl border border-[#EFECE4] bg-[#FCFBF7] p-4">
                    <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                                Saved so far
                            </span>
                            <p className="mt-0.5 truncate text-xl font-bold tabular-nums text-[#1C1917]">
                                {formatSpacedINR(goal.savedAmount)}
                            </p>
                        </div>
                        <div className="shrink-0 text-right">
                            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                                Target
                            </span>
                            <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#78716C]">
                                {formatSpacedINR(goal.targetAmount)}
                            </p>
                        </div>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${status.bar}`}
                            style={{ width: `${Math.max(percent, percent > 0 ? 3 : 0)}%` }}
                        />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-semibold tabular-nums text-[#9A6B0A]">
                            {percent}% funded
                        </span>
                        <span className="tabular-nums text-[#78716C]">
                            {achieved
                                ? "Target reached"
                                : `${formatSpacedINR(remaining)} left`}
                        </span>
                    </div>
                </div>

                {contributing ? (
                    <div
                        ref={wrapperRef}
                        className="mt-4 rounded-xl border border-[#F4E3B2] bg-[#FDF9EE] p-3"
                    >
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-[#9A6B0A]">
                                Add contribution
                            </span>
                            <button
                                type="button"
                                onClick={() => setContributing(false)}
                                aria-label="Close contribution form"
                                className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-[#A8A29E] transition hover:bg-white hover:text-[#1C1917]"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                        <GoalContributionForm
                            onContribute={handleContribute}
                        />
                    </div>
                ) : (
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#F1EDE4] pt-4">
                        <span className="line-clamp-2 text-[10.5px] leading-relaxed text-[#A8A29E]">
                            {status.hint}
                        </span>
                        <button
                            type="button"
                            onClick={() => setContributing(true)}
                            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3 text-[11px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Add money
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
};

export default GoalCard;
