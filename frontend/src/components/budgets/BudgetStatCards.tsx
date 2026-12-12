import React from "react";
import {
    AlertTriangle,
    PiggyBank,
    TrendingDown,
    Wallet,
} from "lucide-react";
import { type BudgetStats, formatSpacedINR } from "./budgetsUtils";

export interface BudgetStatCardsProps {
    stats: BudgetStats;
    monthLabel: string;
}

interface StatCardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor: string;
}

const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
}) => (
    <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#78716C]">{label}</span>
            <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${iconBox}`}
            >
                {icon}
            </span>
        </div>
        <p className={`mt-2 text-xl font-bold tabular-nums ${valueColor}`}>
            {value}
        </p>
        <p className="mt-1 text-[11px] text-[#A8A29E]">{hint}</p>
    </div>
);

export const BudgetStatCards: React.FC<BudgetStatCardsProps> = ({
    stats,
    monthLabel,
}) => {
    const { totalBudget, totalSpent, remaining, overCount, categoryCount } =
        stats;
    const usedPercent =
        totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
                label="Monthly Budget"
                value={formatSpacedINR(totalBudget)}
                hint={`${categoryCount} categor${
                    categoryCount === 1 ? "y" : "ies"
                } budgeted`}
                icon={<Wallet className="h-4 w-4" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                valueColor="text-[#1C1917]"
            />
            <StatCard
                label="Spent"
                value={formatSpacedINR(totalSpent)}
                hint={`${usedPercent}% of budget · ${monthLabel}`}
                icon={<TrendingDown className="h-4 w-4" />}
                iconBox="bg-[#FBEAE8] text-[#A3201A]"
                valueColor="text-[#A3201A]"
            />
            <StatCard
                label={remaining < 0 ? "Over Budget" : "Remaining"}
                value={`${remaining < 0 ? "-" : ""}${formatSpacedINR(
                    Math.abs(remaining)
                )}`}
                hint={
                    remaining < 0
                        ? "Reduce spending to get back on track"
                        : "Still available this month"
                }
                icon={<PiggyBank className="h-4 w-4" />}
                iconBox="bg-[#E4F1EA] text-[#0B4F3A]"
                valueColor={remaining < 0 ? "text-[#A3201A]" : "text-[#0B4F3A]"}
            />
            <StatCard
                label="Over Budget"
                value={String(overCount)}
                hint={
                    overCount === 0
                        ? "All categories are within their limits"
                        : `${overCount} categor${
                              overCount === 1 ? "y has" : "ies have"
                          } exceeded the limit`
                }
                icon={<AlertTriangle className="h-4 w-4" />}
                iconBox={
                    overCount > 0
                        ? "bg-[#FBEAE8] text-[#A3201A]"
                        : "bg-[#EFECE4] text-[#736E5E]"
                }
                valueColor={
                    overCount > 0 ? "text-[#A3201A]" : "text-[#1C1917]"
                }
            />
        </div>
    );
};

export default BudgetStatCards;
