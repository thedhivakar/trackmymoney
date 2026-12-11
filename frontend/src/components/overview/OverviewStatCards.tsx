import React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    PiggyBank,
    ReceiptText,
} from "lucide-react";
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

export const OverviewStatCards: React.FC<OverviewStatCardsProps> = ({
    stats,
}) => {
    const {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        transactionCount,
    } = stats;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label="Total Income"
                value={formatSpacedINR(totalIncome)}
                hint={`${transactionCount} transactions tracked`}
                icon={<ArrowUpRight className="h-4 w-4" />}
                iconBox="bg-[#E6F4EC] text-[#1B5E3A]"
                valueColor="text-[#1B5E3A]"
            />
            <StatCard
                label="Total Expenses"
                value={formatSpacedINR(totalExpenses)}
                hint="Across all categories"
                icon={<ArrowDownRight className="h-4 w-4" />}
                iconBox="bg-[#FCEAEA] text-[#C8372D]"
                valueColor="text-[#C8372D]"
            />
            <StatCard
                label="Net Savings"
                value={`${netSavings < 0 ? "-" : ""}${formatSpacedINR(netSavings)}`}
                hint={netSavings < 0 ? "Spending exceeds income" : "What you kept"}
                icon={<PiggyBank className="h-4 w-4" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                valueColor={netSavings < 0 ? "text-[#C8372D]" : "text-[#1C1917]"}
            />
            <StatCard
                label="Savings Rate"
                value={`${savingsRate}%`}
                hint="Share of income saved"
                icon={<ReceiptText className="h-4 w-4" />}
                iconBox="bg-[#EFECE4] text-[#736E5E]"
                valueColor="text-[#1C1917]"
            />
        </div>
    );
};

export default OverviewStatCards;
