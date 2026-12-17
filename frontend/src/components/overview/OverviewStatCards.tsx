import React from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    ReceiptText,
    Wallet,
} from "lucide-react";
import type { AuthUser } from "../../types/finance";
import { formatSpacedINR } from "../transactions/transactionUtils";
import type { OverviewStats } from "./overviewUtils";

export interface OverviewStatCardsProps {
    stats: OverviewStats;
    user?: AuthUser | null;
}

interface StatItemProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor: string;
    align?: "left" | "right";
}

const getInitials = (user?: AuthUser | null): string => {
    const name = user?.name?.trim();
    if (name) {
        const parts = name.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    }

    const username = user?.username?.trim().replace(/^@/, "");
    if (username) {
        return username.slice(0, 2).toUpperCase();
    }

    return "AC";
};

const StatItem: React.FC<StatItemProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
    align = "left",
}) => {
    const alignRight = align === "right";

    return (
        <div
            className={`flex items-center gap-3 ${
                alignRight ? "sm:flex-row-reverse sm:text-right" : ""
            }`}
        >
            <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconBox}`}
            >
                {icon}
            </span>
            <div className={alignRight ? "sm:items-end" : ""}>
                <p className="text-[11px] font-medium tracking-wide text-[#78716C] uppercase">
                    {label}
                </p>
                <p className={`mt-0.5 text-2xl font-bold tabular-nums ${valueColor}`}>
                    {value}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#A8A29E]">{hint}</p>
            </div>
        </div>
    );
};

export const OverviewStatCards: React.FC<OverviewStatCardsProps> = ({
    stats,
    user,
}) => {
    const {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        transactionCount,
    } = stats;

    const displayName =
        user?.name?.trim() || user?.username?.trim() || "Your account";
    const username = user?.username?.trim().replace(/^@/, "");
    const initials = getInitials(user);
    const year = new Date().getFullYear();

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs sm:p-6">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
                <div className="order-2 space-y-5 lg:order-1">
                    <StatItem
                        label="Total Income"
                        value={formatSpacedINR(totalIncome)}
                        hint={`This year · ${transactionCount} transactions`}
                        icon={<ArrowUpRight className="h-4 w-4" />}
                        iconBox="bg-[#FEF3C7] text-[#B45309]"
                        valueColor="text-[#1C1917]"
                        align="right"
                    />
                    <div className="hidden h-px bg-[#F1EDE4] lg:block" />
                    <StatItem
                        label="Total Expenses"
                        value={formatSpacedINR(totalExpenses)}
                        hint="This year · across all categories"
                        icon={<ArrowDownRight className="h-4 w-4" />}
                        iconBox="bg-[#FEE2E2] text-[#DC2626]"
                        valueColor="text-[#1C1917]"
                        align="right"
                    />
                </div>

                <div className="order-1 flex flex-col items-center text-center lg:order-2 lg:px-8">
                    <div className="relative">
                        <div className="absolute -inset-1 rounded-full bg-gradient-to-b from-[#F4E3B2] to-[#E7E2D8]" />
                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt={displayName}
                                className="relative h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm sm:h-28 sm:w-28"
                            />
                        ) : (
                            <span className="relative grid h-24 w-24 place-items-center rounded-full border-4 border-white bg-[#9A6B0A] text-2xl font-bold text-white shadow-sm sm:h-28 sm:w-28">
                                {initials}
                            </span>
                        )}
                    </div>
                    <p className="mt-4 text-base font-bold tracking-tight text-[#1C1917]">
                        {displayName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#A8A29E]">
                        {username ? `@${username}` : "Track My Money"}
                    </p>
                    <span className="mt-3 inline-flex items-center rounded-full border border-[#F4E3B2] bg-[#FDF9EF] px-3 py-1 text-[10px] font-semibold tracking-wide text-[#9A6B0A] uppercase">
                        {year} overview
                    </span>
                </div>

                <div className="order-3 space-y-5">
                    <StatItem
                        label="Net Savings"
                        value={`${netSavings < 0 ? "-" : ""}${formatSpacedINR(netSavings)}`}
                        hint={
                            netSavings < 0
                                ? "This year · spending exceeds income"
                                : "This year · what you kept"
                        }
                        icon={<Wallet className="h-4 w-4" />}
                        iconBox="bg-[#DCFCE7] text-[#15803D]"
                        valueColor="text-[#1C1917]"
                        align="left"
                    />
                    <div className="hidden h-px bg-[#F1EDE4] lg:block" />
                    <StatItem
                        label="Savings Rate"
                        value={`${savingsRate}%`}
                        hint="This year · share of income saved"
                        icon={<ReceiptText className="h-4 w-4" />}
                        iconBox="bg-[#E0E7FF] text-[#4338CA]"
                        valueColor="text-[#1C1917]"
                        align="left"
                    />
                </div>
            </div>
        </section>
    );
};

export default OverviewStatCards;