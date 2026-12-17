import React, { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Activity, PieChart, TrendingUp, Wallet } from "lucide-react";
import type { Transaction } from "../types/finance";
import { PageHeader } from "../components/ui/PageHeader";
import {
    formatSpacedINR,
    normalizeTransaction,
    parseDateToLocalDate,
} from "../components/transactions/transactionUtils";

export interface AnalyticsPageProps {
    transactions: Transaction[];
}

const PIE_COLORS = ["#9A6B0A", "#0B4F3A", "#A3201A", "#7C6BA8", "#2F6F96", "#B08D57"];

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ transactions }) => {
    const normalized = useMemo(
        () => (transactions ?? []).map(normalizeTransaction).filter((tx) => tx.type !== "transaction"),
        [transactions]
    );

    const stats = useMemo(() => {
        let income = 0;
        let expense = 0;
        const byCategory = new Map<string, number>();
        for (const tx of normalized) {
            if (tx.amount >= 0) income += tx.amount;
            else {
                const amt = Math.abs(tx.amount);
                expense += amt;
                byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + amt);
            }
        }
        const topCategories = Array.from(byCategory.entries())
            .map(([category, amount]) => ({ category, amount }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 6);
        return {
            income,
            expense,
            net: income - expense,
            rate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
            topCategories,
            count: normalized.length,
        };
    }, [normalized]);

    const months = useMemo(() => {
        const map = new Map<string, { label: string; income: number; expense: number; ts: number }>();
        for (const tx of normalized) {
            const d = parseDateToLocalDate(tx.date);
            if (!d) continue;
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
            const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
            const row = map.get(key) ?? {
                label,
                income: 0,
                expense: 0,
                ts: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
            };
            if (tx.amount >= 0) row.income += tx.amount;
            else row.expense += Math.abs(tx.amount);
            map.set(key, row);
        }
        return Array.from(map.values())
            .sort((a, b) => a.ts - b.ts)
            .slice(-6);
    }, [normalized]);

    const maxMonth = Math.max(...months.flatMap((m) => [m.income, m.expense]), 1);
    const totalCategoryAmount = stats.topCategories.reduce((sum, c) => sum + c.amount, 0) || 1;
    let pieOffset = 0;

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <PageHeader
                title="Analytics"
                subtitle="A visual breakdown of your income, spending, and trends."
            />

            <div className="overflow-hidden rounded-2xl bg-[#1F1B16] p-5 text-white shadow-lg sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#C8C2B6] uppercase">Net position</p>
                        <p className={`mt-2 text-3xl font-bold tabular-nums sm:text-4xl ${stats.net < 0 ? "text-[#FCA5A5]" : "text-[#FDE9B8]"}`}>
                            {stats.net < 0 ? "-" : "+"}{formatSpacedINR(stats.net)}
                        </p>
                        <p className="mt-1 text-xs text-[#A8A29E]">Across {stats.count} transactions</p>
                    </div>
                    <div className="flex gap-6">
                        <div>
                            <p className="text-[11px] text-[#A8A29E]">Savings rate</p>
                            <p className="mt-1 text-xl font-semibold tabular-nums">{stats.rate}%</p>
                        </div>
                        <div>
                            <p className="text-[11px] text-[#A8A29E]">Income / Expense</p>
                            <p className="mt-1 text-xs tabular-nums text-[#D6D0C4]">
                                +{formatSpacedINR(stats.income)} / -{formatSpacedINR(stats.expense)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-[#78716C]">Income</p>
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E4F1EA] text-[#0B4F3A]"><ArrowUpRight className="h-4 w-4" /></span>
                    </div>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-[#0B4F3A]">{formatSpacedINR(stats.income)}</p>
                    <p className="mt-1 text-[11px] text-[#A8A29E]">Total credits recorded</p>
                </div>
                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-[#78716C]">Expenses</p>
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FBEAE8] text-[#A3201A]"><ArrowDownRight className="h-4 w-4" /></span>
                    </div>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-[#A3201A]">{formatSpacedINR(stats.expense)}</p>
                    <p className="mt-1 text-[11px] text-[#A8A29E]">Total debits recorded</p>
                </div>
                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-[#78716C]">Transactions</p>
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EFECE4] text-[#736E5E]"><Activity className="h-4 w-4" /></span>
                    </div>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-[#1C1917]">{stats.count}</p>
                    <p className="mt-1 text-[11px] text-[#A8A29E]">Income + expense records</p>
                </div>
                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-[#78716C]">Top category</p>
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EFECE4] text-[#736E5E]"><Wallet className="h-4 w-4" /></span>
                    </div>
                    <p className="mt-2 truncate text-lg font-bold text-[#1C1917]">
                        {stats.topCategories[0]?.category ?? "—"}
                    </p>
                    <p className="mt-1 text-[11px] text-[#A8A29E]">
                        {stats.topCategories[0] ? formatSpacedINR(stats.topCategories[0].amount) : "No data"}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs lg:col-span-3">
                    <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#F5F2EB] text-[#57534E]"><TrendingUp className="h-4 w-4" /></span>
                        <div>
                            <h2 className="text-sm font-semibold text-[#1C1917]">Income vs expense</h2>
                            <p className="text-[11px] text-[#78716C]">Last 6 months trend</p>
                        </div>
                    </div>
                    <div className="mt-5 space-y-4">
                        {months.length === 0 ? (
                            <p className="text-xs text-[#78716C]">No monthly data yet.</p>
                        ) : (
                            months.map((m) => (
                                <div key={m.label}>
                                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                        <span className="font-medium text-[#57534E]">{m.label}</span>
                                        <span className="tabular-nums text-[#A8A29E]">
                                            +{formatSpacedINR(m.income)} / -{formatSpacedINR(m.expense)}
                                        </span>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="h-2 overflow-hidden rounded-full bg-[#F5F2EB]">
                                            <div className="h-full rounded-full bg-[#0B4F3A]" style={{ width: `${(m.income / maxMonth) * 100}%` }} />
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#F5F2EB]">
                                            <div className="h-full rounded-full bg-[#A3201A]" style={{ width: `${(m.expense / maxMonth) * 100}%` }} />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="mt-5 flex items-center gap-4 border-t border-[#EFECE4] pt-3 text-[10.5px] text-[#78716C]">
                        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#0B4F3A]" /> Income</span>
                        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#A3201A]" /> Expense</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs lg:col-span-2">
                    <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#F5F2EB] text-[#57534E]"><PieChart className="h-4 w-4" /></span>
                        <div>
                            <h2 className="text-sm font-semibold text-[#1C1917]">Spending mix</h2>
                            <p className="text-[11px] text-[#78716C]">Top categories</p>
                        </div>
                    </div>
                    {stats.topCategories.length === 0 ? (
                        <p className="mt-6 text-xs text-[#78716C]">No expense data yet.</p>
                    ) : (
                        <>
                            <div className="mt-5 flex items-center justify-center">
                                <div
                                    className="h-36 w-36 rounded-full"
                                    style={{
                                        background: `conic-gradient(${stats.topCategories
                                            .map((c, i) => {
                                                const pct = (c.amount / totalCategoryAmount) * 100;
                                                const start = pieOffset;
                                                pieOffset += pct;
                                                return `${PIE_COLORS[i % PIE_COLORS.length]} ${start}% ${pieOffset}%`;
                                            })
                                            .join(", ")})`,
                                    }}
                                >
                                    <div className="grid h-full w-full place-items-center">
                                        <div className="grid h-20 w-20 place-items-center rounded-full bg-white text-center shadow-inner">
                                            <div>
                                                <p className="text-[9px] text-[#A8A29E]">Spent</p>
                                                <p className="text-[11px] font-bold tabular-nums text-[#1C1917]">{formatSpacedINR(stats.expense)}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 space-y-2">
                                {stats.topCategories.map((c, i) => (
                                    <div key={c.category} className="flex items-center justify-between gap-2 text-[11px]">
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                                            <span className="truncate font-medium text-[#57534E]">{c.category}</span>
                                        </span>
                                        <span className="shrink-0 tabular-nums text-[#1C1917]">{formatSpacedINR(c.amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
