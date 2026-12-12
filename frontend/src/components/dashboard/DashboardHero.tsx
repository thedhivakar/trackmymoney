import React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    PiggyBank,
    ReceiptText,
    Wallet,
} from "lucide-react";
import {
    formatSpacedINR,
    type ReportStats,
    type StatDeltas,
} from "../reports/reportUtils";

export interface DashboardHeroProps {
    monthLabel: string;
    comparisonLabel: string;
    stats: ReportStats;
    deltas: StatDeltas | null;
}

interface DeltaChipProps {
    delta: number | null | undefined;
    unit?: "%" | "pts";
    invert?: boolean;
}

const DeltaChip: React.FC<DeltaChipProps> = ({
    delta,
    unit = "%",
    invert = false,
}) => {
    if (typeof delta !== "number") return null;

    if (delta === 0) {
        return (
            <span className="rounded-full bg-[#EFECE4] px-1.5 py-0.5 text-[10px] font-semibold text-[#736E5E]">
                0{unit}
            </span>
        );
    }

    const isUp = delta > 0;
    const isGood = invert ? !isUp : isUp;
    const Icon = isUp ? ArrowUpRight : ArrowDownRight;

    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                isGood
                    ? "bg-[#E4F1EA] text-[#0B4F3A]"
                    : "bg-[#FBEAE8] text-[#A3201A]"
            }`}
        >
            <Icon className="h-2.5 w-2.5" />
            {isUp ? "+" : ""}
            {delta}
            {unit}
        </span>
    );
};

const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const DashboardHero: React.FC<DashboardHeroProps> = ({
    monthLabel,
    comparisonLabel,
    stats,
    deltas,
}) => {
    const negative = stats.net < 0;
    const rate = Math.max(0, Math.min(100, stats.savingsRate));
    const ringDash = (rate / 100) * RING_CIRCUMFERENCE;
    const ringColor = negative ? "#A3201A" : "#0B4F3A";
    const comparisonHint = comparisonLabel
        ? `vs ${comparisonLabel}`
        : "No prior month data";

    const savingsHint =
        stats.savingsRate >= 30
            ? "Excellent buffer"
            : stats.savingsRate >= 10
              ? "On track this month"
              : stats.savingsRate >= 0
                ? "Room to improve"
                : "Spending exceeds income";

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="grid gap-5 lg:grid-cols-[1.4fr_auto]">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#FDF3D7] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#9A6B0A]">
                            Month snapshot
                        </span>
                        <span className="text-[11px] font-medium text-[#78716C]">
                            {monthLabel}
                        </span>
                    </div>

                    <p className="mt-3 text-[11px] font-medium text-[#78716C]">
                        Net savings
                    </p>
                    <p
                        className={`text-3xl font-bold tabular-nums ${
                            negative ? "text-[#A3201A]" : "text-[#0B4F3A]"
                        }`}
                    >
                        {negative ? "-" : ""}
                        {formatSpacedINR(stats.net)}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A8A29E]">
                        {negative
                            ? "Expenses ran higher than income this month."
                            : `You kept ${stats.savingsRate}% of this month's income.`}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3">
                            <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                                <Wallet className="h-3 w-3 text-[#0B4F3A]" />
                                Income
                            </span>
                            <p className="mt-1 text-sm font-bold tabular-nums text-[#0B4F3A]">
                                {formatSpacedINR(stats.income)}
                            </p>
                            <div className="mt-1 flex min-h-[16px] flex-wrap items-center gap-1.5">
                                <DeltaChip delta={deltas?.income} />
                                <span className="truncate text-[9.5px] text-[#A8A29E]">
                                    {comparisonHint}
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3">
                            <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                                <ArrowDownRight className="h-3 w-3 text-[#A3201A]" />
                                Expenses
                            </span>
                            <p className="mt-1 text-sm font-bold tabular-nums text-[#A3201A]">
                                {formatSpacedINR(stats.expense)}
                            </p>
                            <div className="mt-1 flex min-h-[16px] flex-wrap items-center gap-1.5">
                                <DeltaChip
                                    delta={deltas?.expense}
                                    invert
                                />
                                <span className="truncate text-[9.5px] text-[#A8A29E]">
                                    {comparisonHint}
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3">
                            <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                                <ReceiptText className="h-3 w-3 text-[#9A6B0A]" />
                                Transactions
                            </span>
                            <p className="mt-1 text-sm font-bold tabular-nums text-[#1C1917]">
                                {stats.transactionCount}
                            </p>
                            <div className="mt-1 flex min-h-[16px] items-center gap-1 text-[9.5px] text-[#A8A29E]">
                                <PiggyBank className="h-3 w-3 text-[#9A6B0A]" />
                                Across your accounts
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4 border-t border-[#EFECE4] pt-4 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                    <div className="relative h-28 w-28 shrink-0">
                        <svg
                            viewBox="0 0 100 100"
                            className="h-full w-full -rotate-90"
                            role="img"
                            aria-label={`Savings rate ${stats.savingsRate}%`}
                        >
                            <circle
                                cx="50"
                                cy="50"
                                r={RING_RADIUS}
                                fill="none"
                                stroke="#F1EDE4"
                                strokeWidth="10"
                            />
                            <circle
                                cx="50"
                                cy="50"
                                r={RING_RADIUS}
                                fill="none"
                                stroke={ringColor}
                                strokeWidth="10"
                                strokeLinecap="round"
                                strokeDasharray={`${ringDash} ${
                                    RING_CIRCUMFERENCE - ringDash
                                }`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span
                                className={`text-xl font-bold tabular-nums ${
                                    negative
                                        ? "text-[#A3201A]"
                                        : "text-[#1C1917]"
                                }`}
                            >
                                {stats.savingsRate}%
                            </span>
                            <span className="text-[9px] uppercase tracking-wide text-[#A8A29E]">
                                saved
                            </span>
                        </div>
                    </div>

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#1C1917]">
                            Savings rate
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-[#78716C]">
                            {savingsHint}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <DeltaChip
                                delta={deltas?.savingsRate}
                                unit="pts"
                            />
                        </div>
                        <p className="mt-1 text-[9.5px] text-[#A8A29E]">
                            Goal: 20% or more
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DashboardHero;
