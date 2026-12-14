import React from "react";
import {
    Activity,
    ArrowDownLeft,
    ArrowUpRight,
    MessageCircle,
    PieChart,
} from "lucide-react";
import type { AdminTotals } from "../../types/admin";
import { formatAdminINR } from "./adminUtils";

export interface AdminHealthCardProps {
    totals: AdminTotals;
}

const Meter: React.FC<{
    label: string;
    value: number;
    hint: string;
    barClass: string;
}> = ({ label, value, hint, barClass }) => {
    const safeValue = Math.min(Math.max(value, 0), 100);

    return (
        <div>
            <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-medium text-[#57534E]">{label}</span>
                <span className="font-semibold tabular-nums text-[#1C1917]">
                    {safeValue}%
                </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                <div
                    className={`h-full rounded-full ${barClass}`}
                    style={{ width: `${safeValue}%` }}
                />
            </div>
            <p className="mt-1 text-[9.5px] text-[#A8A29E]">{hint}</p>
        </div>
    );
};

export const AdminHealthCard: React.FC<AdminHealthCardProps> = ({ totals }) => {
    const moneyTotal = Math.max(totals.totalIncome + totals.totalExpense, 1);
    const incomeShare = Math.round((totals.totalIncome / moneyTotal) * 100);
    const expenseShare = Math.max(0, 100 - incomeShare);

    const coverage =
        totals.totalUsers > 0
            ? Math.round(
                  (totals.usersWithTransactions / totals.totalUsers) * 100
              )
            : 0;
    const engagement =
        totals.totalUsers > 0
            ? Math.round((totals.active7d / totals.totalUsers) * 100)
            : 0;
    const whatsapp =
        totals.totalUsers > 0
            ? Math.round((totals.whatsappLinked / totals.totalUsers) * 100)
            : 0;

    return (
        <section className="flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs sm:p-5">
            <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#E4F1EA] text-[#0B4F3A]">
                        <Activity className="h-3.5 w-3.5" />
                    </span>
                    Platform health
                </h2>
                <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                    How users are engaging with their money over time.
                </p>
            </div>

            <div className="mt-4 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3">
                <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                        <PieChart className="h-3 w-3 text-[#9A6B0A]" />
                        Money flow
                    </span>
                    <span className="text-[9.5px] text-[#A8A29E]">
                        {incomeShare}% in / {expenseShare}% out
                    </span>
                </div>

                <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                    <span
                        className="h-full bg-[#0B4F3A]"
                        style={{ width: `${incomeShare}%` }}
                    />
                    <span
                        className="h-full bg-[#A3201A]"
                        style={{ width: `${expenseShare}%` }}
                    />
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div>
                        <span className="flex items-center gap-1 text-[9px] font-medium text-[#78716C]">
                            <ArrowDownLeft className="h-2.5 w-2.5 text-[#0B4F3A]" />
                            Income
                        </span>
                        <p className="mt-0.5 truncate text-[11px] font-semibold tabular-nums text-[#0B4F3A]">
                            {formatAdminINR(totals.totalIncome)}
                        </p>
                    </div>
                    <div>
                        <span className="flex items-center gap-1 text-[9px] font-medium text-[#78716C]">
                            <ArrowUpRight className="h-2.5 w-2.5 text-[#A3201A]" />
                            Expense
                        </span>
                        <p className="mt-0.5 truncate text-[11px] font-semibold tabular-nums text-[#A3201A]">
                            {formatAdminINR(totals.totalExpense)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-4 flex-1 space-y-3">
                <Meter
                    label="Users tracking data"
                    value={coverage}
                    hint={`${totals.usersWithTransactions} of ${totals.totalUsers} accounts have transactions`}
                    barClass="bg-[#0B4F3A]"
                />
                <Meter
                    label="Weekly engagement"
                    value={engagement}
                    hint={`${totals.active7d} users signed in during the last 7 days`}
                    barClass="bg-gradient-to-r from-[#9A6B0A] to-[#E2BE63]"
                />
                <Meter
                    label="WhatsApp adoption"
                    value={whatsapp}
                    hint={`${totals.whatsappLinked} accounts linked their number`}
                    barClass="bg-[#2F5AA8]"
                />
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F1EDE4] pt-3 text-[10px] text-[#A8A29E]">
                <span className="inline-flex items-center gap-1.5">
                    <MessageCircle className="h-3 w-3" />
                    {totals.transactions7d} transactions this week
                </span>
                <span className="rounded-full bg-[#F5F2EB] px-2 py-0.5 font-semibold text-[#78716C]">
                    {totals.newUsers30d} new / 30d
                </span>
            </div>
        </section>
    );
};

export default AdminHealthCard;
