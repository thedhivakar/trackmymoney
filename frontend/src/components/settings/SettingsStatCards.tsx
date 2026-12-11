import React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    ReceiptText,
    Target,
} from "lucide-react";
import type { Transaction } from "../../types/finance";
import { computeOverviewStats } from "../overview/overviewUtils";
import { formatSpacedINR } from "../transactions/transactionUtils";

export interface SettingsStatCardsProps {
    transactions: Transaction[];
    goalsCount: number;
}

interface StatCardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor = "text-[#1C1917]",
}) => (
    <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-medium text-[#78716C]">
                {label}
            </span>
            <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconBox}`}
            >
                {icon}
            </span>
        </div>
        <p className={`mt-2 text-lg font-bold tabular-nums ${valueColor}`}>
            {value}
        </p>
        <p className="mt-0.5 text-[10.5px] text-[#A8A29E]">{hint}</p>
    </div>
);

export const SettingsStatCards: React.FC<SettingsStatCardsProps> = ({
    transactions,
    goalsCount,
}) => {
    const stats = computeOverviewStats(transactions);

    return (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
                label="Transactions"
                value={String(stats.transactionCount)}
                hint="Total activity tracked"
                icon={<ReceiptText className="h-4 w-4" />}
                iconBox="bg-[#EFECE4] text-[#736E5E]"
            />
            <StatCard
                label="Total Income"
                value={formatSpacedINR(stats.totalIncome)}
                hint="All time"
                icon={<ArrowUpRight className="h-4 w-4" />}
                iconBox="bg-[#E6F4EC] text-[#1B5E3A]"
                valueColor="text-[#1B5E3A]"
            />
            <StatCard
                label="Total Expenses"
                value={formatSpacedINR(stats.totalExpenses)}
                hint="All time"
                icon={<ArrowDownRight className="h-4 w-4" />}
                iconBox="bg-[#FCEAEA] text-[#C8372D]"
                valueColor="text-[#C8372D]"
            />
            <StatCard
                label="Savings Goals"
                value={String(goalsCount)}
                hint={goalsCount === 1 ? "Active goal" : "Active goals"}
                icon={<Target className="h-4 w-4" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                valueColor="text-[#9A6B0A]"
            />
        </div>
    );
};

export default SettingsStatCards;
