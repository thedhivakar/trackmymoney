import React from "react";
import { PiggyBank, TrendingDown, TrendingUp } from "lucide-react";
import { formatSpacedINR } from "./transactionUtils";

export interface TransactionSummaryCardsProps {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
}

interface SummaryCardProps {
    label: string;
    value: number;
    tone: "income" | "expense" | "savings";
    icon: React.ReactNode;
}

const TONE_CLASSES: Record<
    SummaryCardProps["tone"],
    { iconBox: string; value: string }
> = {
    income: {
        iconBox: "bg-[#E6F4EC] text-[#1B5E3A]",
        value: "text-[#1B5E3A]",
    },
    expense: {
        iconBox: "bg-[#FCEAEA] text-[#C8372D]",
        value: "text-[#C8372D]",
    },
    savings: {
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        value: "text-[#1C1917]",
    },
};

const SummaryCard: React.FC<SummaryCardProps> = ({
    label,
    value,
    tone,
    icon,
}) => {
    const toneClasses = TONE_CLASSES[tone];
    return (
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneClasses.iconBox}`}
            >
                {icon}
            </span>
            <div>
                <span className="text-xs text-[#78716C]">{label}</span>
                <p
                    className={`mt-0.5 text-lg font-bold tabular-nums ${toneClasses.value}`}
                >
                    {formatSpacedINR(value)}
                </p>
            </div>
        </div>
    );
};

export const TransactionSummaryCards: React.FC<
    TransactionSummaryCardsProps
> = ({ totalIncome, totalExpenses, netSavings }) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
            label="Total Income"
            value={totalIncome}
            tone="income"
            icon={<TrendingUp className="h-5 w-5" />}
        />
        <SummaryCard
            label="Total Expenses"
            value={totalExpenses}
            tone="expense"
            icon={<TrendingDown className="h-5 w-5" />}
        />
        <SummaryCard
            label="Net Savings"
            value={netSavings}
            tone="savings"
            icon={<PiggyBank className="h-5 w-5" />}
        />
    </div>
);

export default TransactionSummaryCards;
