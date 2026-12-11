import React from "react";
import { ArrowRight, Target } from "lucide-react";
import { Link } from "react-router-dom";
import type { FinancialGoal } from "../goals/goalsUtils";
import { formatSpacedINR, getGoalProgress } from "../goals/goalsUtils";

export interface OverviewGoalsProps {
    goals: FinancialGoal[];
}

export const OverviewGoals: React.FC<OverviewGoalsProps> = ({ goals }) => (
    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                    <Target className="h-4 w-4" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Savings Goals
                    </h2>
                    <p className="text-[11px] text-[#78716C]">
                        Progress toward your targets
                    </p>
                </div>
            </div>
            <Link
                to="/goals"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6B0A] hover:underline"
            >
                Manage
                <ArrowRight className="h-3 w-3" />
            </Link>
        </div>

        {goals.length === 0 ? (
            <p className="mt-6 py-8 text-center text-xs text-[#78716C]">
                No goals yet. Create one to start tracking progress.
            </p>
        ) : (
            <ul className="mt-5 space-y-4">
                {goals.slice(0, 3).map((goal) => {
                    const { percent, remaining } = getGoalProgress(goal);

                    return (
                        <li key={goal.id}>
                            <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-xs font-medium text-[#1C1917]">
                                    {goal.title}
                                </span>
                                <span className="shrink-0 text-[11px] font-semibold text-[#9A6B0A]">
                                    {percent}%
                                </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                <div
                                    className="h-full rounded-full bg-[#9A6B0A] transition-all"
                                    style={{ width: `${Math.max(percent, 2)}%` }}
                                />
                            </div>
                            <p className="mt-1 text-[10.5px] tabular-nums text-[#78716C]">
                                {formatSpacedINR(goal.savedAmount)} of{" "}
                                {formatSpacedINR(goal.targetAmount)} ·{" "}
                                {formatSpacedINR(remaining)} to go
                            </p>
                        </li>
                    );
                })}
            </ul>
        )}
    </section>
);

export default OverviewGoals;
