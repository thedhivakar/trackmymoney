import React from "react";
import { ArrowDownRight, ArrowUpRight, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { formatSpacedINR } from "./transactionUtils";

export interface TransactionSummaryCardsProps {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
    /** Label for the period the totals cover, e.g. "December, 2026". */
    periodLabel?: string;
    /** Percentage change vs. the previous month, or null when unavailable. */
    incomeChange?: number | null;
    expenseChange?: number | null;
    savingsChange?: number | null;
}

interface SummaryCardProps {
    label: string;
    value: number;
    tone: "income" | "expense" | "savings";
    icon: React.ReactNode;
    periodLabel?: string;
    change?: number | null;
}

const TONE_CLASSES: Record<
    SummaryCardProps["tone"],
    { iconBox: string; value: string }
> = {
    income: {
        iconBox: "bg-[#E4F1EA] text-[#0B4F3A]",
        value: "text-[#1C1917]",
    },
    expense: {
        iconBox: "bg-[#FBEAE8] text-[#A3201A]",
        value: "text-[#1C1917]",
    },
    savings: {
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        value: "text-[#1C1917]",
    },
};

const formatPercent = (value: number): string => {
    const abs = Math.abs(value);
    const rounded = abs >= 10 ? abs.toFixed(1) : abs.toFixed(2);
    return `${parseFloat(rounded)}%`;
};

const ChangeBadge: React.FC<{
    change: number;
    tone: SummaryCardProps["tone"];
}> = ({ change, tone }) => {
    const isUp = change >= 0;
    const Arrow = isUp ? ArrowUpRight : ArrowDownRight;
    const isPositive = tone === "expense" ? !isUp : isUp;

    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${
                isPositive
                    ? "bg-[#E4F1EA] text-[#0B4F3A]"
                    : "bg-[#FBEAE8] text-[#A3201A]"
            }`}
        >
            <Arrow className="h-3 w-3" strokeWidth={2.5} />
            {formatPercent(change)}
        </span>
    );
};

const SummaryCard: React.FC<SummaryCardProps> = ({
    label,
    value,
    tone,
    icon,
    periodLabel,
    change,
}) => {
    const toneClasses = TONE_CLASSES[tone];
    return (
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
                        className={`mt-1.5 truncate text-[26px] leading-none font-bold tracking-tight tabular-nums ${toneClasses.value}`}
                    >
                        {formatSpacedINR(value)}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                        {typeof change === "number" && Number.isFinite(change) ? (
                            <>
                                <ChangeBadge change={change} tone={tone} />
                                <span className="text-[10.5px] text-[#A8A29E]">
                                    vs last month
                                </span>
                            </>
                        ) : (
                            <span className="text-[10.5px] text-[#A8A29E]">
                                No data last month
                            </span>
                        )}
                    </div>
                </div>
                <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneClasses.iconBox}`}
                >
                    {icon}
                </span>
            </div>
        </div>
    );
};

export const TransactionSummaryCards: React.FC<
    TransactionSummaryCardsProps
> = ({
    totalIncome,
    totalExpenses,
    netSavings,
    periodLabel,
    incomeChange = null,
    expenseChange = null,
    savingsChange = null,
}) => (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <SummaryCard
            label="Total Income"
            value={totalIncome}
            tone="income"
            icon={<TrendingUp className="h-5 w-5" />}
            periodLabel={periodLabel}
            change={incomeChange}
        />
        <SummaryCard
            label="Total Expenses"
            value={totalExpenses}
            tone="expense"
            icon={<TrendingDown className="h-5 w-5" />}
            periodLabel={periodLabel}
            change={expenseChange}
        />
        <SummaryCard
            label="Net Savings"
            value={netSavings}
            tone="savings"
            icon={<Wallet className="h-5 w-5" />}
            periodLabel={periodLabel}
            change={savingsChange}
        />
    </div>
);

export default TransactionSummaryCards;
