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
    periodLabel?: string;
}

const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
    periodLabel,
}) => (
    <div className="group rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#E0D9C9] hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="text-xs font-medium text-[#78716C]">
                        {label}
                    </span>
                    {periodLabel && (
                        <span className="text-[10px] font-medium text-[#A8A29E]">
                            · {periodLabel}
                        </span>
                    )}
                </div>
                <p
                    className={`mt-1.5 truncate text-[26px] leading-none font-bold tracking-tight tabular-nums ${valueColor}`}
                >
                    {value}
                </p>
                <p className="mt-2 text-[10.5px] text-[#A8A29E]">{hint}</p>
            </div>
            <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${iconBox}`}
            >
                {icon}
            </span>
        </div>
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
                icon={<Wallet className="h-5 w-5" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                valueColor="text-[#1C1917]"
                periodLabel={monthLabel}
            />
            <StatCard
                label="Spent"
                value={formatSpacedINR(totalSpent)}
                hint={`${usedPercent}% of budget`}
                icon={<TrendingDown className="h-5 w-5" />}
                iconBox="bg-[#FBEAE8] text-[#A3201A]"
                valueColor="text-[#1C1917]"
                periodLabel={monthLabel}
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
                icon={<PiggyBank className="h-5 w-5" />}
                iconBox="bg-[#E4F1EA] text-[#0B4F3A]"
                valueColor="text-[#1C1917]"
                periodLabel={monthLabel}
            />
            <StatCard
                label="Over Budget Categories"
                value={String(overCount)}
                hint={
                    overCount === 0
                        ? "All categories are within their limits"
                        : `${overCount} categor${
                              overCount === 1 ? "y has" : "ies have"
                          } exceeded the limit`
                }
                icon={<AlertTriangle className="h-5 w-5" />}
                iconBox={
                    overCount > 0
                        ? "bg-[#FBEAE8] text-[#A3201A]"
                        : "bg-[#EFECE4] text-[#736E5E]"
                }
                valueColor={
                    overCount > 0 ? "text-[#A3201A]" : "text-[#1C1917]"
                }
                periodLabel={monthLabel}
            />
        </div>
    );
};

export default BudgetStatCards;
