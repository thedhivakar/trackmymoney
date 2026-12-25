import React from "react";
import { ReceiptText, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { formatSpacedINR } from "../transactions/transactionUtils";
import type { OverviewStats } from "./overviewUtils";

export interface OverviewStatCardsProps {
    stats: OverviewStats;
}

interface StatCardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconClass: string;
    valueClass?: string;
}

const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconClass,
    valueClass = "text-[#1C1917]",
}) => (
    <article className="group rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#E0D9C9] hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <p className="text-xs font-medium text-[#78716C]">{label}</p>
                <p className={`mt-1.5 truncate text-[26px] leading-none font-bold tracking-tight tabular-nums ${valueClass}`}>
                    {value}
                </p>
                <p className="mt-2 text-[10.5px] text-[#A8A29E]">{hint}</p>
            </div>
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${iconClass}`}>
                {icon}
            </span>
        </div>
    </article>
);

export const OverviewStatCards: React.FC<OverviewStatCardsProps> = ({ stats }) => {
    const { totalIncome, totalExpenses, netSavings, savingsRate, transactionCount } = stats;
    const year = new Date().getFullYear();

    return (
        <section aria-label="Year overview" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label="Total income"
                value={formatSpacedINR(totalIncome)}
                hint={`${year} · ${transactionCount} transactions`}
                icon={<TrendingUp className="h-5 w-5" />}
                iconClass="bg-[#E4F1EA] text-[#0B4F3A]"
            />
            <StatCard
                label="Total expenses"
                value={formatSpacedINR(totalExpenses)}
                hint={`${year} · across all categories`}
                icon={<TrendingDown className="h-5 w-5" />}
                iconClass="bg-[#FBEAE8] text-[#A3201A]"
            />
            <StatCard
                label="Net savings"
                value={`${netSavings < 0 ? "-" : ""}${formatSpacedINR(netSavings)}`}
                hint={netSavings < 0 ? "Spending exceeds income" : "Income kept after expenses"}
                icon={<Wallet className="h-5 w-5" />}
                iconClass="bg-[#E4F1EA] text-[#0B4F3A]"
                valueClass={netSavings < 0 ? "text-[#A3201A]" : undefined}
            />
            <StatCard
                label="Savings rate"
                value={`${savingsRate}%`}
                hint="Share of income saved"
                icon={<ReceiptText className="h-5 w-5" />}
                iconClass="bg-[#FDF3D7] text-[#9A6B0A]"
            />
        </section>
    );
};

export default OverviewStatCards;
