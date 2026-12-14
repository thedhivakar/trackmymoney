import React from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    ArrowRight,
    Settings,
    ShieldCheck,
    Users,
} from "lucide-react";
import { AdminActivityChart } from "../components/admin/AdminActivityChart";
import {
    AdminErrorBanner,
    AdminErrorState,
} from "../components/admin/AdminErrorState";
import { AdminHeader } from "../components/admin/AdminHeader";
import { AdminHealthCard } from "../components/admin/AdminHealthCard";
import { AdminSkeleton } from "../components/admin/AdminSkeleton";
import { AdminStatCards } from "../components/admin/AdminStatCards";
import { formatAdminTime, formatCompactNumber } from "../components/admin/adminUtils";
import { useAdminOverview } from "../components/admin/useAdminOverview";

export const AdminPage: React.FC = () => {
    const { data, loading, refreshing, error, refresh } = useAdminOverview();

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <AdminHeader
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
                    <AdminStatCards totals={data.totals} />

                    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                        <AdminActivityChart trend={data.trend} />
                        <AdminHealthCard totals={data.totals} />
                    </div>

                    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#F5F2EB] text-[#57534E]">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                    </span>
                                    Admin workspace
                                </h2>
                                <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                                    Jump straight to the area you need to
                                    manage.
                                </p>
                            </div>
                        </div>

                        <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            <Link
                                to="/admin/users"
                                className="group flex items-center gap-3 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3 transition hover:border-[#D9D2C4] hover:bg-white"
                            >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                    <Users className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[11.5px] font-semibold text-[#1C1917]">
                                        User directory
                                    </span>
                                    <span className="block truncate text-[10px] text-[#A8A29E]">
                                        {formatCompactNumber(
                                            data.totals.totalUsers
                                        )}{" "}
                                        accounts ·{" "}
                                        {data.totals.newUsers7d} new this week
                                    </span>
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-[#C8C2B6] transition group-hover:translate-x-0.5 group-hover:text-[#9A6B0A]" />
                            </Link>

                            <Link
                                to="/admin/activity"
                                className="group flex items-center gap-3 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3 transition hover:border-[#D9D2C4] hover:bg-white"
                            >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E4F1EA] text-[#0B4F3A]">
                                    <Activity className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[11.5px] font-semibold text-[#1C1917]">
                                        Platform activity
                                    </span>
                                    <span className="block truncate text-[10px] text-[#A8A29E]">
                                        {formatCompactNumber(
                                            data.totals.transactions7d
                                        )}{" "}
                                        transactions this week
                                    </span>
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-[#C8C2B6] transition group-hover:translate-x-0.5 group-hover:text-[#0B4F3A]" />
                            </Link>

                            <Link
                                to="/admin/settings"
                                className="group flex items-center gap-3 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3 transition hover:border-[#D9D2C4] hover:bg-white"
                            >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F1EDE4] text-[#57534E]">
                                    <Settings className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[11.5px] font-semibold text-[#1C1917]">
                                        Admin settings
                                    </span>
                                    <span className="block truncate text-[10px] text-[#A8A29E]">
                                        Your profile, password and security
                                    </span>
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 text-[#C8C2B6] transition group-hover:translate-x-0.5 group-hover:text-[#57534E]" />
                            </Link>
                        </div>
                    </section>

                    <p className="flex flex-wrap items-center justify-center gap-1.5 pb-1 text-center text-[9.5px] uppercase tracking-[0.12em] text-[#A8A29E]">
                        <ShieldCheck className="h-3 w-3" />
                        Administrator console · data generated{" "}
                        {formatAdminTime(data.generatedAt)}
                    </p>
                </>
            ) : null}
        </div>
    );
};

export default AdminPage;
