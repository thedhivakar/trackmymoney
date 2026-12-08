import React, { useEffect, useMemo, useState } from "react";
import type { Transaction } from "../types/finance";

export interface ReportPageProps {
    transactions: Transaction[];
    loading?: boolean;
    error?: string | null;
}

const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.abs(value)
    );

const formatSpacedINR = (amount: number): string => `₹${formatINR(amount)}`;

const extractYear = (tx: Transaction): string => {
    const dateMatch = tx.date?.match(/\b((?:19|20)\d{2})\b/);
    if (dateMatch) return dateMatch[1];

    const monthMatch = tx.month?.match(/\b((?:19|20)\d{2})\b/);
    if (monthMatch) return monthMatch[1];

    return "Unknown";
};

const normalizeMonthLabel = (tx: Transaction): string => {
    const year = extractYear(tx);
    const trimmedMonth = tx.month?.trim();

    if (trimmedMonth && trimmedMonth !== "Unknown") {
        if (year !== "Unknown" && !trimmedMonth.includes(year)) {
            return `${trimmedMonth}, ${year}`;
        }
        return trimmedMonth;
    }

    if (tx.date?.trim()) {
        const parsed = Date.parse(tx.date);
        if (!Number.isNaN(parsed)) {
            return new Intl.DateTimeFormat("en-US", {
                month: "long",
                year: "numeric",
            })
                .format(new Date(parsed))
                .replace(" ", ", ");
        }
    }

    return "Unknown";
};

const parseMonthTimestamp = (label: string): number => {
    const parsed = Date.parse(`1 ${label}`);
    return Number.isNaN(parsed) ? 0 : parsed;
};

export const ReportPage: React.FC<ReportPageProps> = ({
    transactions,
    loading = false,
    error = null,
}) => {
    const [selectedYear, setSelectedYear] = useState<string>("all");
    const [selectedMonth, setSelectedMonth] = useState<string>("all");

    const availableYears = useMemo(() => {
        const years = new Set<string>();
        for (const tx of transactions ?? []) {
            const yr = extractYear(tx);
            if (yr !== "Unknown") {
                years.add(yr);
            }
        }
        return Array.from(years).sort((a, b) => Number(b) - Number(a));
    }, [transactions]);

    useEffect(() => {
        if (selectedYear !== "all" && !availableYears.includes(selectedYear)) {
            setSelectedYear("all");
        }
    }, [availableYears, selectedYear]);

    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        for (const tx of transactions ?? []) {
            const yr = extractYear(tx);
            if (selectedYear !== "all" && yr !== selectedYear) continue;
            const mLabel = normalizeMonthLabel(tx);
            if (mLabel !== "Unknown") {
                months.add(mLabel);
            }
        }
        return Array.from(months).sort(
            (a, b) => parseMonthTimestamp(b) - parseMonthTimestamp(a)
        );
    }, [transactions, selectedYear]);

    useEffect(() => {
        if (selectedMonth !== "all" && !availableMonths.includes(selectedMonth)) {
            setSelectedMonth("all");
        }
    }, [availableMonths, selectedMonth]);

    const filteredTransactions = useMemo(() => {
        return (transactions ?? []).filter((tx) => {
            const yr = extractYear(tx);
            if (selectedYear !== "all" && yr !== selectedYear) return false;

            const mLabel = normalizeMonthLabel(tx);
            if (selectedMonth !== "all" && mLabel !== selectedMonth) return false;

            return true;
        });
    }, [transactions, selectedYear, selectedMonth]);

    const { monthlySummary } = useMemo(() => {
        const monthMap = new Map<
            string,
            { income: number; expense: number; count: number }
        >();

        for (const tx of filteredTransactions) {
            const abs = Math.abs(tx.amount);
            const isIncome = tx.amount > 0 || tx.type === "income";

            const mKey = normalizeMonthLabel(tx);
            const mEntry = monthMap.get(mKey) ?? {
                income: 0,
                expense: 0,
                count: 0,
            };
            if (isIncome) mEntry.income += abs;
            else mEntry.expense += abs;
            mEntry.count += 1;
            monthMap.set(mKey, mEntry);
        }

        const monthList = Array.from(monthMap.entries())
            .map(([month, data]) => ({
                month,
                ...data,
                net: data.income - data.expense,
            }))
            .sort((a, b) => parseMonthTimestamp(b.month) - parseMonthTimestamp(a.month));

        return {
            monthlySummary: monthList,
        };
    }, [filteredTransactions]);

    const hasActiveFilter = selectedYear !== "all" || selectedMonth !== "all";

    return (
        <div className="font-inter space-y-6 p-6 text-stone-900 sm:p-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Financial Reports
                    </h1>
                    <p className="mt-0.5 text-xs text-[#78716C]">
                        Analyze income, spending patterns, and monthly cash flow
                    </p>
                </div>

                {/* Year & Month Filter Controls */}
                <div className="flex flex-wrap items-center gap-2">
                    <select
                        aria-label="Filter by year"
                        value={selectedYear}
                        onChange={(e) => {
                            setSelectedYear(e.target.value);
                            setSelectedMonth("all");
                        }}
                        className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
                    >
                        <option value="all">All Years</option>
                        {availableYears.map((yr) => (
                            <option key={yr} value={yr}>
                                {yr}
                            </option>
                        ))}
                    </select>

                    <select
                        aria-label="Filter by month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="h-9 cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
                    >
                        <option value="all">All Months</option>
                        {availableMonths.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>

                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedYear("all");
                                setSelectedMonth("all");
                            }}
                            className="h-9 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-[#EAE5DA] bg-white text-xs text-[#78716C]">
                    Generating report...
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                    <div className="flex items-center justify-between border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                        <h2 className="text-sm font-semibold text-[#1C1917]">
                            Monthly Cash Flow
                        </h2>
                        {selectedYear !== "all" && (
                            <span className="rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A6B0A]">
                                {selectedYear}
                            </span>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-[#EFECE4] bg-[#FCFBF7] text-[11px] font-semibold tracking-[0.05em] text-[#736E5E] uppercase">
                                    <th className="px-5 py-3">Month</th>
                                    <th className="px-5 py-3">Income</th>
                                    <th className="px-5 py-3">Expense</th>
                                    <th className="px-5 py-3 text-right">Net</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EFECE4]">
                                {monthlySummary.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-5 py-8 text-center text-[#78716C]"
                                        >
                                            {selectedYear !== "all"
                                                ? `No monthly records found for ${selectedYear}.`
                                                : "No monthly records available."}
                                        </td>
                                    </tr>
                                ) : (
                                    monthlySummary.map((row) => (
                                        <tr key={row.month} className="hover:bg-[#FAF7F0]">
                                            <td className="px-5 py-3.5 font-medium text-[#1C1917]">
                                                {row.month}
                                            </td>
                                            <td className="px-5 py-3.5 tabular-nums text-[#1B5E3A]">
                                                +{formatSpacedINR(row.income)}
                                            </td>
                                            <td className="px-5 py-3.5 tabular-nums text-[#C8372D]">
                                                -{formatSpacedINR(row.expense)}
                                            </td>
                                            <td
                                                className={`px-5 py-3.5 text-right font-semibold tabular-nums ${row.net < 0
                                                        ? "text-[#C8372D]"
                                                        : "text-[#1C1917]"
                                                    }`}
                                            >
                                                {row.net < 0 ? "-" : "+"}
                                                {formatSpacedINR(row.net)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportPage;