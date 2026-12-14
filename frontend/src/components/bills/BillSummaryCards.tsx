import React from "react";
import { CalendarClock, PiggyBank, Repeat, AlertTriangle } from "lucide-react";
import type { BillSummary } from "./billsUtils";
import { formatSpacedINR } from "../transactions/transactionUtils";

export interface BillSummaryCardsProps {
    summary: BillSummary;
}

interface CardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    tone: "neutral" | "warm" | "danger" | "green";
}

const TONE_CLASSES: Record<CardProps["tone"], { icon: string; value: string }> =
    {
        neutral: {
            icon: "bg-[#F5F2EB] text-[#57534E]",
            value: "text-[#1C1917]",
        },
        warm: {
            icon: "bg-[#FDF3D7] text-[#9A6B0A]",
            value: "text-[#9A6B0A]",
        },
        danger: {
            icon: "bg-[#FBEAE8] text-[#A3201A]",
            value: "text-[#A3201A]",
        },
        green: {
            icon: "bg-[#E4F1EA] text-[#0B4F3A]",
            value: "text-[#0B4F3A]",
        },
    };

const Card: React.FC<CardProps> = ({ label, value, hint, icon, tone }) => {
    const classes = TONE_CLASSES[tone];

    return (
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs transition hover:border-[#E0D9C9] hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#78716C]">
                        {label}
                    </p>
                    <p
                        className={`mt-1.5 truncate text-[22px] leading-none font-bold tracking-tight tabular-nums ${classes.value}`}
                    >
                        {value}
                    </p>
                    <p className="mt-2 truncate text-[10.5px] text-[#A8A29E]">
                        {hint}
                    </p>
                </div>
                <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${classes.icon}`}
                >
                    {icon}
                </span>
            </div>
        </div>
    );
};

export const BillSummaryCards: React.FC<BillSummaryCardsProps> = ({
    summary,
}) => (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Card
            label="Monthly outflow"
            value={formatSpacedINR(summary.monthlyOutflow)}
            hint={`${summary.activeCount} active payment${summary.activeCount === 1 ? "" : "s"}`}
            icon={<PiggyBank className="h-5 w-5" />}
            tone="neutral"
        />
        <Card
            label="Due this week"
            value={formatSpacedINR(summary.dueAmount)}
            hint={`${summary.dueCount} payment${summary.dueCount === 1 ? "" : "s"} coming up`}
            icon={<CalendarClock className="h-5 w-5" />}
            tone="warm"
        />
        <Card
            label="Overdue"
            value={formatSpacedINR(summary.overdueAmount)}
            hint={`${summary.overdueCount} payment${summary.overdueCount === 1 ? "" : "s"} need attention`}
            icon={<AlertTriangle className="h-5 w-5" />}
            tone="danger"
        />
        <Card
            label="Subscriptions"
            value={String(summary.subscriptionCount)}
            hint="Recurring memberships"
            icon={<Repeat className="h-5 w-5" />}
            tone="green"
        />
    </div>
);

export default BillSummaryCards;
