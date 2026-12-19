import React from "react";
import { ReceiptText, TrendingDown, TrendingUp, Wallet } from "lucide-react";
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
    iconColor: string;
    valueColor: string;
    align?: "left" | "right";
    className?: string;
}

const getInitials = (user?: AuthUser | null): string => {
    const name = user?.name?.trim();
    if (name) return name[0].toUpperCase();
    const username = user?.username?.trim().replace(/^@/, "");
    if (username) return username[0].toUpperCase();
    return "U";
};

const StatItem: React.FC<StatItemProps> = ({
    label,
    value,
    hint,
    icon,
    iconColor,
    valueColor,
    align = "left",
    className = "",
}) => {
    const alignRight = align === "right";
    return (
        <div
            className={`flex items-start gap-2.5 ${alignRight ? "sm:flex-row-reverse sm:text-right" : ""} ${className}`}
        >
            <span className={`mt-0.5 shrink-0 ${iconColor}`}>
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
        <section className="mt-14 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs sm:p-6">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-0">
                <div className="order-2 lg:order-1 lg:border-r lg:border-[#EAE5DA]/60">
                    <StatItem
                        label="Total Income"
                        value={formatSpacedINR(totalIncome)}
                        hint={`This year · ${transactionCount} transactions`}
                        icon={<TrendingUp className="h-4 w-4" />}
                        iconColor="text-[#0B4F3A]"
                        valueColor="text-[#1C1917]"
                        align="right"
                        className="lg:pr-8 lg:pb-5"
                    />
                    <div className="my-5 h-px bg-[#EAE5DA]/60 lg:my-0" />
                    <StatItem
                        label="Total Expenses"
                        value={formatSpacedINR(totalExpenses)}
                        hint="This year · across all categories"
                        icon={<TrendingDown className="h-4 w-4" />}
                        iconColor="text-[#A3201A]"
                        valueColor="text-[#1C1917]"
                        align="right"
                        className="lg:pt-5 lg:pr-8"
                    />
                </div>

                <div className="order-1 -mt-20 flex flex-col items-center text-center sm:-mt-24 lg:order-2 lg:px-10">
                    <div className="rounded-full bg-gradient-to-b from-[#F4E3B2] to-[#E7E2D8] p-1 shadow-md">
                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt={displayName}
                                className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
                            />
                        ) : (
                            <span className="grid h-24 w-24 place-items-center rounded-full bg-[#ECEAE5] text-2xl font-semibold text-[#57534E] sm:h-28 sm:w-28">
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
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF9EF] px-3 py-1 text-[10px] font-semibold tracking-wide text-[#9A6B0A] uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#9A6B0A]" />
                        {year} overview
                    </span>
                </div>

                <div className="order-3 lg:border-l lg:border-[#EAE5DA]/60">
                    <StatItem
                        label="Net Savings"
                        value={`${netSavings < 0 ? "-" : ""}${formatSpacedINR(netSavings)}`}
                        hint={
                            netSavings < 0
                                ? "This year · spending exceeds income"
                                : "This year · what you kept"
                        }
                        icon={<Wallet className="h-4 w-4" />}
                        iconColor="text-[#0B4F3A]"
                        valueColor="text-[#1C1917]"
                        align="left"
                        className="lg:pb-5 lg:pl-8"
                    />
                    <div className="my-5 h-px bg-[#EAE5DA]/60 lg:my-0" />
                    <StatItem
                        label="Savings Rate"
                        value={`${savingsRate}%`}
                        hint="This year · share of income saved"
                        icon={<ReceiptText className="h-4 w-4" />}
                        iconColor="text-[#9A6B0A]"
                        valueColor="text-[#1C1917]"
                        align="left"
                        className="lg:pt-5 lg:pl-8"
                    />
                </div>
            </div>
        </section>
    );
};

export default OverviewStatCards;