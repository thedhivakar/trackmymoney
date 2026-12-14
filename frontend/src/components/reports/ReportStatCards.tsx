import React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    PiggyBank,
    ReceiptText,
    Wallet,
} from "lucide-react";
import { formatSpacedINR, type ReportStats, type StatDeltas } from "./reportUtils";

export interface ReportStatCardsProps {
    stats: ReportStats;
    deltas: StatDeltas | null;
    comparisonLabel: string;
}

interface DeltaBadgeProps {
    delta: number;
    unit: "%" | "pts";
    invert?: boolean;
}

const DeltaBadge: React.FC<DeltaBadgeProps> = ({
    delta,
    unit,
    invert = false,
}) => {
    if (delta === 0) {
        return (
            <span className="rounded-full bg-[#EFECE4] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#736E5E]">
                0{unit}
            </span>
        );
    }

    const isUp = delta > 0;
    const isGood = invert ? !isUp : isUp;
    const Icon = isUp ? ArrowUpRight : ArrowDownRight;

    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold ${
                isGood
                    ? "bg-[#E4F1EA] text-[#0B4F3A]"
                    : "bg-[#FBEAE8] text-[#A3201A]"
            }`}
        >
            <Icon className="h-3 w-3" />
            {isUp ? "+" : ""}
            {delta}
            {unit}
        </span>
    );
};

interface StatItemProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor: string;
    delta?: number | null;
    deltaUnit?: "%" | "pts";
    invertDelta?: boolean;
}

const StatItem: React.FC<StatItemProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
    delta,
    deltaUnit = "%",
    invertDelta = false,
}) => (
    <div className="min-w-0">
        <div className="flex items-center gap-2">
            <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconBox}`}
            >
                {icon}
            </span>
            <span className="truncate text-xs font-medium text-[#78716C]">
                {label}
            </span>
        </div>
        <p className={`mt-2 text-xl font-bold tabular-nums ${valueColor}`}>
            {value}
        </p>
        <div className="mt-1 flex min-h-[18px] flex-wrap items-center gap-1.5">
            {typeof delta === "number" && (
                <DeltaBadge
                    delta={delta}
                    unit={deltaUnit}
                    invert={invertDelta}
                />
            )}
            <span className="text-[11px] text-[#A8A29E]">{hint}</span>
        </div>
    </div>
);

export const ReportStatCards: React.FC<ReportStatCardsProps> = ({
    stats,
    deltas,
    comparisonLabel,
}) => {
    const trendHint = comparisonLabel ? `vs ${comparisonLabel}` : "";
    const savingsHint =
        stats.savingsRate >= 30
            ? "Excellent buffer"
            : stats.savingsRate >= 10
              ? "Share of income saved"
              : "Room to improve";

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <StatItem
                    label="Total Income"
                    value={formatSpacedINR(stats.income)}
                    hint={
                        deltas
                            ? trendHint
                            : `${stats.transactionCount} transactions in ${
                                  stats.monthCount === 1 ? "month" : "period"
                              }`
                    }
                    icon={<Wallet className="h-4 w-4" />}
                    iconBox="bg-[#E4F1EA] text-[#0B4F3A]"
                    valueColor="text-[#0B4F3A]"
                    delta={deltas?.income}
                />
                <StatItem
                    label="Total Expenses"
                    value={formatSpacedINR(stats.expense)}
                    hint={deltas ? trendHint : "Across all categories"}
                    icon={<ArrowDownRight className="h-4 w-4" />}
                    iconBox="bg-[#FBEAE8] text-[#A3201A]"
                    valueColor="text-[#A3201A]"
                    delta={deltas?.expense}
                    invertDelta
                />
                <StatItem
                    label="Net Savings"
                    value={`${stats.net < 0 ? "-" : ""}${formatSpacedINR(
                        stats.net
                    )}`}
                    hint={
                        stats.net < 0
                            ? "Spending exceeds income"
                            : deltas
                              ? trendHint
                              : "What you kept"
                    }
                    icon={<PiggyBank className="h-4 w-4" />}
                    iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                    valueColor={
                        stats.net < 0 ? "text-[#A3201A]" : "text-[#1C1917]"
                    }
                    delta={deltas?.net}
                />
                <StatItem
                    label="Savings Rate"
                    value={`${stats.savingsRate}%`}
                    hint={deltas?.savingsRate != null ? trendHint : savingsHint}
                    icon={<ReceiptText className="h-4 w-4" />}
                    iconBox="bg-[#EFECE4] text-[#736E5E]"
                    valueColor="text-[#1C1917]"
                    delta={deltas?.savingsRate}
                    deltaUnit="pts"
                />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#EFECE4] pt-3 text-[10.5px] text-[#78716C]">
                <span>
                    <strong className="font-semibold text-[#1C1917]">
                        {stats.transactionCount}
                    </strong>{" "}
                    transactions
                </span>
                <span>
                    <strong className="font-semibold text-[#1C1917]">
                        {stats.monthCount}
                    </strong>{" "}
                    month{stats.monthCount === 1 ? "" : "s"}
                </span>
                <span>
                    Avg monthly expense{" "}
                    <strong className="font-semibold text-[#1C1917]">
                        {formatSpacedINR(stats.averageMonthlyExpense)}
                    </strong>
                </span>
                <span>
                    Avg expense{" "}
                    <strong className="font-semibold text-[#1C1917]">
                        {formatSpacedINR(stats.averageExpense)}
                    </strong>
                </span>
            </div>
        </section>
    );
};

export default ReportStatCards;
