import React from "react";
import {
    Activity,
    ArrowLeftRight,
    Database,
    IndianRupee,
    MessageCircle,
    ShieldCheck,
    UserCheck,
    UserPlus,
    Users,
} from "lucide-react";
import type { AdminTotals } from "../../types/admin";
import { formatAdminINR, formatCompactINR, formatCompactNumber } from "./adminUtils";

export interface AdminStatCardsProps {
    totals: AdminTotals;
}

interface MiniStatProps {
    label: string;
    value: string;
    hint?: string;
    icon: React.ReactNode;
    valueClass?: string;
}

const MiniStat: React.FC<MiniStatProps> = ({
    label,
    value,
    hint,
    icon,
    valueClass = "text-[#1C1917]",
}) => (
    <div className="rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 py-2.5">
        <span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
            {icon}
            {label}
        </span>
        <span
            className={`mt-1 block truncate text-base font-bold tabular-nums ${valueClass}`}
        >
            {value}
        </span>
        {hint && (
            <span className="mt-0.5 block truncate text-[9.5px] text-[#A8A29E]">
                {hint}
            </span>
        )}
    </div>
);

const HeroChip: React.FC<{
    label: string;
    value: number;
    icon: React.ReactNode;
}> = ({ label, value, icon }) => (
    <div className="flex items-center gap-2 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
            {icon}
        </span>
        <span className="min-w-0">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.08em] text-[#78716C]">
                {label}
            </span>
            <span className="block text-sm font-bold tabular-nums text-[#1C1917]">
                {value}
            </span>
        </span>
    </div>
);

export const AdminStatCards: React.FC<AdminStatCardsProps> = ({ totals }) => {
    const dataCoverage =
        totals.totalUsers > 0
            ? Math.round(
                  (totals.usersWithTransactions / totals.totalUsers) * 100
              )
            : 0;
    const whatsappRate =
        totals.totalUsers > 0
            ? Math.round((totals.whatsappLinked / totals.totalUsers) * 100)
            : 0;

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                            <Users className="h-3.5 w-3.5" />
                        </span>
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                            Platform overview
                        </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-end gap-x-3 gap-y-1">
                        <p className="text-4xl font-bold tracking-tight tabular-nums text-[#1C1917] sm:text-5xl">
                            {totals.totalUsers}
                        </p>
                        <p className="pb-1.5 text-[12px] text-[#78716C]">
                            total account
                            {totals.totalUsers === 1 ? "" : "s"}
                        </p>
                    </div>

                    <p className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-[#78716C]">
                        <span>
                            {totals.regularUsers} member
                            {totals.regularUsers === 1 ? "" : "s"}
                        </span>
                        <span className="h-1 w-1 rounded-full bg-[#D9D2C4]" />
                        <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3 w-3 text-[#9A6B0A]" />
                            {totals.adminUsers} administrator
                            {totals.adminUsers === 1 ? "" : "s"}
                        </span>
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <HeroChip
                            label="Active today"
                            value={totals.activeToday}
                            icon={<Activity className="h-3.5 w-3.5" />}
                        />
                        <HeroChip
                            label="Active 7d"
                            value={totals.active7d}
                            icon={<UserCheck className="h-3.5 w-3.5" />}
                        />
                        <HeroChip
                            label="New today"
                            value={totals.newUsersToday}
                            icon={<UserPlus className="h-3.5 w-3.5" />}
                        />
                        <HeroChip
                            label="New 7d"
                            value={totals.newUsers7d}
                            icon={<UserPlus className="h-3.5 w-3.5" />}
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] p-4">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                            Usage at a glance
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E4F1EA] px-2 py-0.5 text-[9px] font-semibold text-[#0B4F3A]">
                            <span className="h-1 w-1 rounded-full bg-[#7FCFAE]" />
                            Live
                        </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <MiniStat
                            label="Transactions"
                            value={formatCompactNumber(
                                totals.totalTransactions
                            )}
                            hint={`${totals.transactionsToday} added today`}
                            icon={
                                <ArrowLeftRight className="h-3 w-3 text-[#9A6B0A]" />
                            }
                        />
                        <MiniStat
                            label="Tracked value"
                            value={formatCompactINR(totals.totalTrackedVolume)}
                            hint={`${formatCompactINR(
                                totals.averageTrackedPerUser
                            )} avg / user`}
                            icon={
                                <IndianRupee className="h-3 w-3 text-[#0B4F3A]" />
                            }
                            valueClass="text-[#0B4F3A]"
                        />
                        <MiniStat
                            label="With data"
                            value={`${dataCoverage}%`}
                            hint={`${totals.usersWithTransactions} of ${totals.totalUsers} users`}
                            icon={
                                <Database className="h-3 w-3 text-[#9A6B0A]" />
                            }
                        />
                        <MiniStat
                            label="WhatsApp"
                            value={`${whatsappRate}%`}
                            hint={`${totals.whatsappLinked} linked`}
                            icon={
                                <MessageCircle className="h-3 w-3 text-[#0B4F3A]" />
                            }
                        />
                    </div>

                    <div className="mt-3 border-t border-[#EFECE4] pt-3">
                        <div className="flex items-center justify-between text-[10px]">
                            <span className="text-[#78716C]">
                                Weekly engagement
                            </span>
                            <span className="font-semibold tabular-nums text-[#1C1917]">
                                {totals.activeRate}%
                            </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#9A6B0A] to-[#F4D58D]"
                                style={{
                                    width: `${Math.min(
                                        Math.max(totals.activeRate, 0),
                                        100
                                    )}%`,
                                }}
                            />
                        </div>
                        <p className="mt-2 text-[9.5px] leading-relaxed text-[#78716C]">
                            {formatAdminINR(totals.totalIncome)} income and{" "}
                            {formatAdminINR(totals.totalExpense)} expense
                            recorded across all accounts.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AdminStatCards;
