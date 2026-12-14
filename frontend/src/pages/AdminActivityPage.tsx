import React from "react";
import { CalendarDays } from "lucide-react";
import { AdminActivityChart } from "../components/admin/AdminActivityChart";
import {
    AdminErrorBanner,
    AdminErrorState,
} from "../components/admin/AdminErrorState";
import { AdminHeader } from "../components/admin/AdminHeader";
import { AdminHealthCard } from "../components/admin/AdminHealthCard";
import { AdminSkeleton } from "../components/admin/AdminSkeleton";
import {
    formatCompactINR,
    formatCompactNumber,
} from "../components/admin/adminUtils";
import { useAdminOverview } from "../components/admin/useAdminOverview";

export const AdminActivityPage: React.FC = () => {
    const { data, loading, refreshing, error, refresh } = useAdminOverview();

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <AdminHeader
                title="Platform activity"
                subtitle="Signups, transactions and money movement across the last 14 days."
                lastUpdated={data?.generatedAt}
                refreshing={refreshing}
                onRefresh={refresh}
            />

            {error && data && (
                <AdminErrorBanner error={error} onRetry={refresh} />
            )}

            {loading && !data ? (
                <AdminSkeleton />
            ) : error && !data ? (
                <AdminErrorState error={error} onRetry={refresh} />
            ) : data ? (
                <>
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                        <AdminActivityChart trend={data.trend} />
                        <AdminHealthCard totals={data.totals} />
                    </div>

                    <section className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                        <div className="border-b border-[#F1EDE4] px-4 py-4 sm:px-5">
                            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#F5F2EB] text-[#57534E]">
                                    <CalendarDays className="h-3.5 w-3.5" />
                                </span>
                                Daily breakdown
                            </h2>
                            <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                                New accounts and recorded transactions day by
                                day.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-[#F1EDE4] bg-[#FCFBF7] text-[9px] font-semibold uppercase tracking-[0.08em] text-[#A8A29E]">
                                        <th className="px-4 py-2.5">Day</th>
                                        <th className="px-3 py-2.5 text-right">
                                            New users
                                        </th>
                                        <th className="px-3 py-2.5 text-right">
                                            Transactions
                                        </th>
                                        <th className="px-4 py-2.5 text-right">
                                            Value moved
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F5F2EB]">
                                    {[...data.trend].reverse().map((point) => (
                                        <tr
                                            key={point.date}
                                            className="transition hover:bg-[#FCFBF7]"
                                        >
                                            <td className="px-4 py-2.5 text-[11px] font-medium text-[#1C1917]">
                                                {point.label}
                                            </td>
                                            <td className="px-3 py-2.5 text-right text-[11px] tabular-nums text-[#57534E]">
                                                {point.users === 0
                                                    ? "—"
                                                    : formatCompactNumber(
                                                          point.users
                                                      )}
                                            </td>
                                            <td className="px-3 py-2.5 text-right text-[11px] tabular-nums text-[#57534E]">
                                                {point.transactions === 0
                                                    ? "—"
                                                    : formatCompactNumber(
                                                          point.transactions
                                                      )}
                                            </td>
                                            <td className="px-4 py-2.5 text-right text-[11px] font-semibold tabular-nums text-[#1C1917]">
                                                {point.amount === 0
                                                    ? "—"
                                                    : formatCompactINR(
                                                          point.amount
                                                      )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            ) : null}
        </div>
    );
};

export default AdminActivityPage;
