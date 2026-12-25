import React from "react";
import { type BudgetStats, formatSpacedINR } from "./budgetsUtils";

export interface BudgetSummaryStripProps {
    stats: BudgetStats;
}

export const BudgetSummaryStrip: React.FC<BudgetSummaryStripProps> = ({
    stats,
}) => (
    <div className="flex justify-end">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#EAE5DA] bg-white px-3 py-1.5 shadow-2xs sm:gap-3">
            <span className="flex items-baseline gap-1 text-[11px]">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                    Budget
                </span>
                <span className="font-bold tabular-nums text-[#1C1917]">
                    {formatSpacedINR(stats.totalBudget)}
                </span>
            </span>
            <span className="h-3.5 w-px bg-[#EAE5DA]" />
            <span className="flex items-baseline gap-1 text-[11px]">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                    Spent
                </span>
                <span className="font-bold tabular-nums text-[#A3201A]">
                    {formatSpacedINR(stats.totalSpent)}
                </span>
            </span>
            <span className="h-3.5 w-px bg-[#EAE5DA]" />
            <span className="flex items-baseline gap-1 text-[11px]">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                    {stats.remaining < 0 ? "Over" : "Left"}
                </span>
                <span
                    className={`font-bold tabular-nums ${
                        stats.remaining < 0
                            ? "text-[#A3201A]"
                            : "text-[#0B4F3A]"
                    }`}
                >
                    {formatSpacedINR(Math.abs(stats.remaining))}
                </span>
            </span>
            {stats.overCount > 0 && (
                <span className="rounded-full bg-[#FBEAE8] px-2 py-0.5 text-[10px] font-semibold text-[#A3201A]">
                    {stats.overCount} over
                </span>
            )}
        </div>
    </div>
);

export default BudgetSummaryStrip;
