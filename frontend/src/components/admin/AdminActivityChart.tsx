import React, { useState } from "react";
import { BarChart3, TrendingUp, Users } from "lucide-react";
import type { AdminTrendPoint } from "../../types/admin";
import { formatCompactINR, formatCompactNumber } from "./adminUtils";

export interface AdminActivityChartProps {
    trend: AdminTrendPoint[];
}

type Metric = "users" | "transactions";

const METRICS: Array<{
    id: Metric;
    label: string;
    icon: React.ReactNode;
}> = [
    {
        id: "transactions",
        label: "Transactions",
        icon: <BarChart3 className="h-3.5 w-3.5" />,
    },
    {
        id: "users",
        label: "Signups",
        icon: <Users className="h-3.5 w-3.5" />,
    },
];

export const AdminActivityChart: React.FC<AdminActivityChartProps> = ({
    trend,
}) => {
    const [metric, setMetric] = useState<Metric>("transactions");

    const values = trend.map((point) =>
        metric === "users" ? point.users : point.transactions
    );
    const maxValue = Math.max(...values, 1);
    const total = values.reduce((sum, value) => sum + value, 0);
    const activeDays = values.filter((value) => value > 0).length;
    const totalAmount = trend.reduce((sum, point) => sum + point.amount, 0);
    const peakIndex = values.indexOf(Math.max(...values));

    return (
        <section className="flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                            <TrendingUp className="h-3.5 w-3.5" />
                        </span>
                        Platform activity
                    </h2>
                    <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                        {metric === "users"
                            ? "New accounts created over the last 14 days."
                            : "Transactions recorded over the last 14 days."}
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Activity metric"
                    className="inline-flex items-center gap-1 rounded-xl border border-[#EAE5DA] bg-[#FAF8F3] p-1"
                >
                    {METRICS.map((option) => {
                        const active = metric === option.id;
                        return (
                            <button
                                key={option.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setMetric(option.id)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition ${
                                    active
                                        ? "bg-white text-[#1C1917] shadow-2xs"
                                        : "text-[#78716C] hover:text-[#1C1917]"
                                }`}
                            >
                                {option.icon}
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-2.5 py-2">
                    <span className="text-[9px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                        14-day total
                    </span>
                    <p className="mt-0.5 text-sm font-bold tabular-nums text-[#1C1917]">
                        {formatCompactNumber(total)}
                    </p>
                </div>
                <div className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-2.5 py-2">
                    <span className="text-[9px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                        Active days
                    </span>
                    <p className="mt-0.5 text-sm font-bold tabular-nums text-[#1C1917]">
                        {activeDays}
                        <span className="text-[10px] font-medium text-[#A8A29E]">
                            /14
                        </span>
                    </p>
                </div>
                <div className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-2.5 py-2">
                    <span className="text-[9px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                        Peak day
                    </span>
                    <p className="mt-0.5 truncate text-sm font-bold text-[#1C1917]">
                        {trend[peakIndex]?.label ?? "—"}
                        <span className="ml-1 text-[10px] font-medium text-[#9A6B0A]">
                            {values[peakIndex] ?? 0}
                        </span>
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-1 items-end">
                <div className="flex h-36 w-full items-end gap-1.5 sm:gap-2">
                    {trend.map((point) => {
                        const value =
                            metric === "users"
                                ? point.users
                                : point.transactions;
                        const height =
                            value === 0
                                ? 3
                                : Math.max(
                                      6,
                                      Math.round((value / maxValue) * 100)
                                  );

                        return (
                            <div
                                key={point.date}
                                className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                                title={`${point.label} · ${value} ${
                                    metric === "users"
                                        ? "signup"
                                        : "transaction"
                                }${value === 1 ? "" : "s"}${
                                    metric === "transactions"
                                        ? ` · ${formatCompactINR(
                                              point.amount
                                          )}`
                                        : ""
                                }`}
                            >
                                <span className="pointer-events-none absolute -top-1 z-10 rounded-md border border-[#F4E3B2] bg-[#FDF3D7] px-1.5 py-0.5 text-[9px] font-semibold text-[#9A6B0A] opacity-0 shadow-md transition group-hover:opacity-100">
                                    {value}
                                </span>
                                <div
                                    className={`w-full rounded-t-[4px] transition-all duration-500 ${
                                        metric === "users"
                                            ? "bg-gradient-to-t from-[#9A6B0A] to-[#E2BE63]"
                                            : "bg-gradient-to-t from-[#0B4F3A] to-[#5FA98A]"
                                    } ${value === 0 ? "opacity-30" : ""}`}
                                    style={{ height: `${height}%` }}
                                />
                                <span className="w-full truncate text-center text-[8px] font-medium text-[#A8A29E] sm:text-[8.5px]">
                                    {point.label.split(" ")[1]}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {metric === "transactions" && (
                <p className="mt-3 border-t border-[#F1EDE4] pt-2.5 text-[10px] text-[#A8A29E]">
                    <span className="font-semibold text-[#78716C]">
                        {formatCompactINR(totalAmount)}
                    </span>{" "}
                    moved through the platform in this window.
                </p>
            )}
        </section>
    );
};

export default AdminActivityChart;
