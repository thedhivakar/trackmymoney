import React from "react";
import { Clock3, PiggyBank, Target, Trophy } from "lucide-react";
import { type GoalSummary, formatSpacedINR } from "./goalsUtils";

export interface GoalSummaryCardsProps {
    summary: GoalSummary;
}

interface MiniStatProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    accent: string;
}

const MiniStat: React.FC<MiniStatProps> = ({
    label,
    value,
    hint,
    icon,
    accent,
}) => (
    <div className="rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 py-2.5">
        <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
            <span className={accent}>{icon}</span>
            {label}
        </span>
        <span className="mt-1.5 block truncate text-base font-bold tabular-nums text-[#1C1917]">
            {value}
        </span>
        <span className="mt-0.5 block truncate text-[10px] text-[#A8A29E]">
            {hint}
        </span>
    </div>
);

export const GoalSummaryCards: React.FC<GoalSummaryCardsProps> = ({
    summary,
}) => {
    const {
        totalGoals,
        totalTarget,
        totalSaved,
        remaining,
        overallPercent,
        achievedCount,
        inProgressCount,
    } = summary;

    const progressWidth = Math.min(100, Math.max(0, overallPercent));

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                            Total saved
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-1 text-[10px] font-semibold text-[#9A6B0A]">
                            {overallPercent}% funded
                        </span>
                    </div>

                    <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-[#1C1917] sm:text-4xl">
                        {formatSpacedINR(totalSaved)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#78716C]">
                        of {formatSpacedINR(totalTarget)} across {totalGoals}{" "}
                        goal{totalGoals === 1 ? "" : "s"}
                    </p>

                    <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-[#B07D12] via-[#D9A93F] to-[#F4D58D] transition-all duration-500"
                            style={{ width: `${progressWidth}%` }}
                        />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#78716C]">
                        <span>{formatSpacedINR(totalSaved)} saved</span>
                        <span>{formatSpacedINR(remaining)} to go</span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                    <MiniStat
                        label="Active"
                        value={String(inProgressCount)}
                        hint="In progress"
                        icon={<Clock3 className="h-3.5 w-3.5" />}
                        accent="text-[#9A6B0A]"
                    />
                    <MiniStat
                        label="Reached"
                        value={String(achievedCount)}
                        hint="Completed"
                        icon={<Trophy className="h-3.5 w-3.5" />}
                        accent="text-[#0B4F3A]"
                    />
                    <MiniStat
                        label="Remaining"
                        value={formatSpacedINR(remaining)}
                        hint="Left to save"
                        icon={<PiggyBank className="h-3.5 w-3.5" />}
                        accent="text-[#9A6B0A]"
                    />
                </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-[#EFECE4] pt-3 text-[10.5px] text-[#78716C]">
                <Target className="h-3.5 w-3.5 shrink-0 text-[#9A6B0A]" />
                Small, steady contributions keep every goal moving forward.
            </div>
        </section>
    );
};

export default GoalSummaryCards;
