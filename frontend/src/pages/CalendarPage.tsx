import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowDownRight,
    ArrowLeftRight,
    ArrowUpRight,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Inbox,
    ReceiptText,
    Wallet,
} from "lucide-react";
import type { Transaction } from "../types/finance";
import {
    buildCalendarCells,
    formatDayLabel,
    formatMonthYear,
    formatTodayLabel,
    groupTransactionsByDate,
    summarizeMonth,
    summarizeTransactions,
    toDateKey,
    WEEKDAY_LABELS,
    type CalendarView,
} from "../components/calendar/calendarUtils";
import {
    CATEGORY_META,
    formatDisplayTime,
    formatSpacedINR,
    normalizeTransaction,
} from "../components/transactions/transactionUtils";

export interface CalendarPageProps {
    transactions?: Transaction[];
}

interface SummaryMetricProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor: string;
}

const SummaryMetric: React.FC<SummaryMetricProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
}) => (
    <div className="flex items-start gap-3">
        <span
            className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${iconBox}`}
        >
            {icon}
        </span>
        <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-[#78716C] uppercase">
                {label}
            </p>
            <p className={`mt-1 text-xl font-bold tabular-nums ${valueColor}`}>
                {value}
            </p>
            <p className="mt-0.5 text-[10.5px] text-[#A8A29E]">{hint}</p>
        </div>
    </div>
);

export const CalendarPage: React.FC<CalendarPageProps> = ({
    transactions = [],
}) => {
    const now = useMemo(() => new Date(), []);
    const [view, setView] = useState<CalendarView>(() => ({
        year: now.getFullYear(),
        month: now.getMonth(),
    }));
    const [selectedKey, setSelectedKey] = useState<string>(() =>
        toDateKey(now)
    );

    const normalized = useMemo(
        () => (transactions ?? []).map(normalizeTransaction),
        [transactions]
    );

    const buckets = useMemo(
        () => groupTransactionsByDate(normalized),
        [normalized]
    );

    const cells = useMemo(() => buildCalendarCells(view), [view]);

    const monthSummary = useMemo(
        () => summarizeMonth(normalized, view),
        [normalized, view]
    );

    const todayKey = toDateKey(now);
    const monthLabel = formatMonthYear(view);

    const selectedItems = buckets.get(selectedKey) ?? [];
    const selectedSummary = summarizeTransactions(selectedItems);
    const selectedLabel = formatDayLabel(
        new Date(`${selectedKey}T00:00:00`)
    );

    const goToMonth = (offset: number) => {
        const next = new Date(view.year, view.month + offset, 1);
        setView({ year: next.getFullYear(), month: next.getMonth() });

        const sameAsToday =
            next.getFullYear() === now.getFullYear() &&
            next.getMonth() === now.getMonth();
        setSelectedKey(toDateKey(sameAsToday ? now : next));
    };

    const goToToday = () => {
        setView({ year: now.getFullYear(), month: now.getMonth() });
        setSelectedKey(todayKey);
    };

    return (
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Calendar
                    </h1>
                    <p className="mt-1 text-xs text-[#78716C]">
                        Browse your money day by day and spot busy spending
                        periods.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 py-1.5 text-[11px] font-medium text-[#78716C]">
                        <CalendarDays className="h-3.5 w-3.5 text-[#9A6B0A]" />
                        {formatTodayLabel(now)}
                    </span>
                    <Link
                        to="/transactions"
                        className="inline-flex items-center gap-1 rounded-full bg-[#9A6B0A] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#825806]"
                    >
                        Manage transactions
                        <ChevronRight className="h-3 w-3" />
                    </Link>
                </div>
            </div>

            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#78716C] uppercase">
                            Month summary
                        </p>
                        <p className="mt-1 text-xs text-[#A8A29E]">{monthLabel}</p>
                    </div>
                    <span className="inline-flex items-center rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-1 text-[10px] font-semibold text-[#57534E]">
                        {monthSummary.count} transactions
                    </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryMetric
                        label="Income"
                        value={formatSpacedINR(monthSummary.income)}
                        hint={`For ${monthLabel}`}
                        icon={<ArrowUpRight className="h-4 w-4" />}
                        iconBox="bg-[#E4F1EA] text-[#0B4F3A]"
                        valueColor="text-[#0B4F3A]"
                    />
                    <SummaryMetric
                        label="Expenses"
                        value={formatSpacedINR(monthSummary.expense)}
                        hint={`For ${monthLabel}`}
                        icon={<ArrowDownRight className="h-4 w-4" />}
                        iconBox="bg-[#FBEAE8] text-[#A3201A]"
                        valueColor="text-[#A3201A]"
                    />
                    <SummaryMetric
                        label="Net"
                        value={`${monthSummary.net < 0 ? "-" : ""}${formatSpacedINR(monthSummary.net)}`}
                        hint={
                            monthSummary.net < 0
                                ? "Spending exceeds income"
                                : "Kept this month"
                        }
                        icon={<Wallet className="h-4 w-4" />}
                        iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                        valueColor={monthSummary.net < 0 ? "text-[#A3201A]" : "text-[#1C1917]"}
                    />
                    <SummaryMetric
                        label="Transactions"
                        value={String(monthSummary.count)}
                        hint="Including transfers"
                        icon={<ReceiptText className="h-4 w-4" />}
                        iconBox="bg-[#EFECE4] text-[#736E5E]"
                        valueColor="text-[#1C1917]"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <section className="rounded-2xl border border-[#EAE5DA] bg-white p-3 shadow-2xs sm:p-4 lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                                <CalendarDays className="h-4 w-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-semibold text-[#1C1917]">
                                    Month view
                                </h2>
                                <p className="text-[11px] text-[#78716C]">
                                    {monthLabel} · {monthSummary.count}{" "}
                                    transaction
                                    {monthSummary.count === 1 ? "" : "s"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                aria-label="Previous month"
                                onClick={() => goToMonth(-1)}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#EAE5DA] text-[#78716C] transition hover:bg-[#FAF7F0] hover:text-[#1C1917]"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={goToToday}
                                className="h-8 cursor-pointer rounded-lg border border-[#EAE5DA] px-2.5 text-[11px] font-semibold text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                            >
                                Today
                            </button>
                            <button
                                type="button"
                                aria-label="Next month"
                                onClick={() => goToMonth(1)}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#EAE5DA] text-[#78716C] transition hover:bg-[#FAF7F0] hover:text-[#1C1917]"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
                        {WEEKDAY_LABELS.map((day) => (
                            <span
                                key={day}
                                className="py-1 text-center text-[8.5px] font-semibold uppercase tracking-wide text-[#A8A29E] sm:text-[9.5px]"
                            >
                                {day}
                            </span>
                        ))}
                    </div>

                    <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
                        {cells.map((cell) => {
                            if (!cell.date) {
                                return (
                                    <div
                                        key={cell.key}
                                        className="min-h-[58px] min-w-0 rounded-lg bg-[#FAF8F3]/70 sm:min-h-[84px] sm:rounded-xl"
                                    />
                                );
                            }

                            const items = buckets.get(cell.key) ?? [];
                            const summary = summarizeTransactions(items);
                            const isToday = cell.key === todayKey;
                            const isSelected = cell.key === selectedKey;

                            return (
                                <button
                                    key={cell.key}
                                    type="button"
                                    onClick={() => setSelectedKey(cell.key)}
                                    className={`flex min-h-[58px] min-w-0 cursor-pointer flex-col gap-1 overflow-hidden rounded-lg border p-1 text-left transition sm:min-h-[84px] sm:rounded-xl sm:p-1.5 ${
                                        isSelected
                                            ? "border-[#9A6B0A] ring-2 ring-[#F4E3B2]"
                                            : "border-[#EFECE4] hover:border-[#D9D2C4] hover:bg-[#FCFBF7]"
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-1">
                                        <span
                                            className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-semibold sm:text-[10.5px] ${
                                                isToday
                                                    ? "bg-[#9A6B0A] text-white"
                                                    : isSelected
                                                      ? "bg-[#FDF3D7] text-[#9A6B0A]"
                                                      : "text-[#57534E]"
                                            }`}
                                        >
                                            {cell.date.getDate()}
                                        </span>
                                        {items.length > 0 && (
                                            <span className="text-[9px] font-medium tabular-nums text-[#A8A29E]">
                                                {items.length}
                                            </span>
                                        )}
                                    </div>

                                    {(summary.income > 0 ||
                                        summary.expense > 0) && (
                                        <>
                                            <div className="flex flex-wrap gap-0.5 sm:hidden">
                                                {summary.income > 0 && (
                                                    <span className="h-1.5 w-1.5 rounded-full bg-[#0B4F3A]" />
                                                )}
                                                {summary.expense > 0 && (
                                                    <span className="h-1.5 w-1.5 rounded-full bg-[#A3201A]" />
                                                )}
                                            </div>
                                            <div className="hidden flex-wrap gap-x-1.5 text-[9px] font-semibold tabular-nums sm:flex">
                                                {summary.income > 0 && (
                                                    <span className="text-[#0B4F3A]">
                                                        +
                                                        {formatSpacedINR(
                                                            summary.income
                                                        )}
                                                    </span>
                                                )}
                                                {summary.expense > 0 && (
                                                    <span className="text-[#A3201A]">
                                                        -
                                                        {formatSpacedINR(
                                                            summary.expense
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        </>
                                    )}

                                    <div className="mt-auto hidden space-y-0.5 sm:block">
                                        {items.slice(0, 2).map((tx) => (
                                            <span
                                                key={tx.id}
                                                className={`block truncate rounded px-1 py-0.5 text-[9px] font-medium ${
                                                    tx.type === "transaction"
                                                        ? "bg-[#FDF3D7] text-[#9A6B0A]"
                                                        : tx.type === "income"
                                                          ? "bg-[#E4F1EA] text-[#0B4F3A]"
                                                          : "bg-[#F6F1E4] text-[#70674F]"
                                                }`}
                                            >
                                                {tx.title}
                                            </span>
                                        ))}
                                        {items.length > 2 && (
                                            <span className="block px-1 text-[9px] font-medium text-[#A8A29E]">
                                                +{items.length - 2} more
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                <section className="flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs sm:p-5">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                                <ReceiptText className="h-4 w-4" />
                            </span>
                            <div>
                                <h2 className="text-sm font-semibold text-[#1C1917]">
                                    {selectedLabel}
                                </h2>
                                <p className="text-[11px] text-[#78716C]">
                                    {selectedItems.length} transaction
                                    {selectedItems.length === 1 ? "" : "s"}
                                </p>
                            </div>
                        </div>
                        {selectedItems.length > 0 && (
                            <span
                                className={`shrink-0 text-xs font-semibold tabular-nums ${
                                    selectedSummary.net < 0
                                        ? "text-[#A3201A]"
                                        : "text-[#0B4F3A]"
                                }`}
                            >
                                {selectedSummary.net < 0 ? "-" : "+"}
                                {formatSpacedINR(selectedSummary.net)}
                            </span>
                        )}
                    </div>

                    {selectedItems.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-xs text-[#78716C]">
                            <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                            <span>No transactions on this day.</span>
                        </div>
                    ) : (
                        <ul className="mt-4 max-h-80 space-y-1 overflow-y-auto">
                            {selectedItems.map((tx) => {
                                const isTransfer = tx.type === "transaction";
                                const isIncome =
                                    !isTransfer &&
                                    (tx.amount > 0 || tx.type === "income");
                                const meta = CATEGORY_META[tx.category];
                                const Icon = isTransfer
                                    ? ArrowLeftRight
                                    : meta.icon;
                                const iconBox = isTransfer
                                    ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                    : meta.iconBox;
                                const detail = isTransfer
                                    ? tx.toAccount
                                        ? `${tx.account} → ${tx.toAccount}`
                                        : "Transfer"
                                    : tx.category;

                                return (
                                    <li key={tx.id}>
                                        <Link
                                            to={`/transactions/${tx.id}`}
                                            state={{ transaction: tx }}
                                            className="flex items-center gap-2.5 rounded-xl px-1.5 py-2 transition hover:bg-[#FCFBF7]"
                                        >
                                            <span
                                                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconBox}`}
                                            >
                                                <Icon className="h-3.5 w-3.5" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-xs font-semibold text-[#1C1917]">
                                                    {tx.title}
                                                </p>
                                                <p className="truncate text-[10.5px] text-[#78716C]">
                                                    {detail} ·{" "}
                                                    {formatDisplayTime(tx.time)}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 text-[11.5px] font-semibold tabular-nums ${
                                                    isTransfer
                                                        ? "text-[#9A6B0A]"
                                                        : isIncome
                                                          ? "text-[#0B4F3A]"
                                                          : "text-[#A3201A]"
                                                }`}
                                            >
                                                {isTransfer
                                                    ? ""
                                                    : isIncome
                                                      ? "+"
                                                      : "-"}
                                                {formatSpacedINR(tx.amount)}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3">
                        <div>
                            <p className="text-[10px] text-[#A8A29E]">
                                Income
                            </p>
                            <p className="mt-0.5 text-[11.5px] font-semibold tabular-nums text-[#0B4F3A]">
                                {formatSpacedINR(selectedSummary.income)}
                            </p>
                        </div>
                        <div className="border-l border-[#EFECE4] pl-3">
                            <p className="text-[10px] text-[#A8A29E]">
                                Expense
                            </p>
                            <p className="mt-0.5 text-[11.5px] font-semibold tabular-nums text-[#A3201A]">
                                {formatSpacedINR(selectedSummary.expense)}
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default CalendarPage;
