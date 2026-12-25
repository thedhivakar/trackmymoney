import React, { useEffect, useRef, useState } from "react";
import {
    Car,
    Check,
    Gift,
    GraduationCap,
    HeartPulse,
    House,
    Laptop,
    Pencil,
    PiggyBank,
    Plane,
    Plus,
    Shield,
    Target,
    Trash2,
    Trophy,
    X,
} from "lucide-react";
import { GoalContributionForm } from "./GoalContributionForm";
import {
    type FinancialGoal,
    type GoalIconKey,
    DEFAULT_GOAL_ICON,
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

const STATUS_STYLES = {
    achieved: {
        label: "Goal reached",
        card: "border-[#BFDCCB]/80 bg-[#F4FBF7] hover:border-[#A7D3BA]",
        badge: "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]",
        bar: "bg-[#0B4F3A]",
        iconBox: "bg-[#E4F1EA] text-[#0B4F3A]",
        value: "text-[#0B4F3A]",
    },
    warning: {
        label: "Almost there",
        card: "border-[#F4D9A6]/80 bg-[#FFFDF7] hover:border-[#EBD09B]",
        badge: "border-[#F4D9A6] bg-[#FDF3D7] text-[#9A6B0A]",
        bar: "bg-[#B45309]",
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        value: "text-[#9A6B0A]",
    },
    safe: {
        label: "In progress",
        card: "border-[#F0E6CE] bg-[#FFFDF8] hover:border-[#E5D7B6]",
        badge: "border-[#F0E2BE] bg-[#FDF5E2] text-[#9A6B0A]",
        bar: "bg-[#C08A0B]",
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        value: "text-[#9A6B0A]",
    },
} as const;

const ICONS: Record<GoalIconKey, React.ComponentType<{ className?: string }>> = {
    target: Target,
    "piggy-bank": PiggyBank,
    home: House,
    car: Car,
    plane: Plane,
    graduation: GraduationCap,
    heart: HeartPulse,
    laptop: Laptop,
    shield: Shield,
    gift: Gift,
};

const getStatus = (achieved: boolean, percent: number) => {
    if (achieved) return STATUS_STYLES.achieved;
    if (percent >= 75) return STATUS_STYLES.warning;
    return STATUS_STYLES.safe;
};

export const GoalCard: React.FC<GoalCardProps> = ({
    goal,
    onStartEdit,
    onRemove,
    onContribute,
}) => {
    const { percent, remaining } = getGoalProgress(goal);
    const achieved = isGoalAchieved(goal);
    const styles = getStatus(achieved, percent);
    const [contributing, setContributing] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const Icon = ICONS[goal.icon ?? DEFAULT_GOAL_ICON] ?? Target;

    useEffect(() => {
        if (!contributing) return;
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as Node | null;
            if (target && wrapperRef.current?.contains(target)) return;
            setContributing(false);
        };
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [contributing]);

    return (
        <article
            className={`w-full overflow-hidden rounded-2xl border px-4 py-3.5 shadow-2xs transition-colors sm:px-5 sm:py-4 ${styles.card}`}
        >
            {/* Top Row: Goal Info + Actions */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${styles.iconBox}`}>
                        {achieved ? <Trophy className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                    </span>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-[13.5px] font-semibold text-[#1C1917] sm:text-sm">
                                {goal.title}
                            </h3>
                            <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${styles.badge}`}
                            >
                                {styles.label}
                            </span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] tabular-nums text-[#78716C]">
                            Target {formatSpacedINR(goal.targetAmount)}
                        </p>
                    </div>
                </div>

                {/* Actions (top-right so progress bar gets full width) */}
                <div className="flex shrink-0 items-center gap-1.5">
                    <div ref={wrapperRef} className="relative">
                        <button
                            type="button"
                            aria-label={
                                contributing
                                    ? `Close add money for ${goal.title}`
                                    : `Add money to ${goal.title}`
                            }
                            aria-expanded={contributing}
                            onClick={() => setContributing((open) => !open)}
                            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition sm:px-3 ${
                                contributing
                                    ? "border-[#DDD6C8] bg-[#F5F2EB] text-[#57534E]"
                                    : "border-[#E6E1D6] bg-white text-[#1C1917] hover:bg-[#FAF8F3]"
                            }`}
                        >
                            {contributing ? (
                                <>
                                    <X className="h-3.5 w-3.5" />
                                    <span>Close</span>
                                </>
                            ) : (
                                <>
                                    <Plus className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Add money</span>
                                </>
                            )}
                        </button>

                        {contributing && (
                            <div className="absolute right-0 top-full z-20 mt-2 w-[min(18rem,calc(100vw-3rem))] rounded-xl border border-[#EAE5DA] bg-white p-2.5 shadow-[0_12px_28px_rgba(28,25,23,0.10)]">
                                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
                                    Add money
                                </p>
                                <GoalContributionForm
                                    compact
                                    onContribute={(amount) => {
                                        const ok = onContribute(amount);
                                        if (ok) setContributing(false);
                                        return ok;
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label={`Edit ${goal.title}`}
                        title="Edit goal"
                        onClick={onStartEdit}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#E6E1D6] bg-white text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                        type="button"
                        aria-label={`Remove ${goal.title}`}
                        title="Remove goal"
                        onClick={onRemove}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#E6E1D6] bg-white text-[#A3201A] transition hover:bg-[#FBEAE8]"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            {/* Bottom Row: Full-width Progress Bar */}
            <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[11.5px]">
                    <span className="tabular-nums text-[#78716C]">
                        <span className="font-semibold text-[#1C1917]">
                            {formatSpacedINR(goal.savedAmount)}
                        </span>{" "}
                        saved
                    </span>
                    <span className={`font-semibold tabular-nums ${styles.value}`}>
                        {percent}%
                    </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
                    <div
                        className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
                        style={{ width: `${percent}%` }}
                    />
                </div>

                <p className="mt-1.5 flex items-center gap-1 text-[11px] tabular-nums text-[#78716C]">
                    {achieved ? (
                        <>
                            <Check className="h-3.5 w-3.5 text-[#0B4F3A]" />
                            <span>Goal reached! You have fully funded this milestone.</span>
                        </>
                    ) : (
                        `${formatSpacedINR(remaining)} left to reach this goal`
                    )}
                </p>
            </div>
        </article>
    );
};

export default GoalCard;