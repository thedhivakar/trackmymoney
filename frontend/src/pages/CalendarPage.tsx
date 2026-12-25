import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/ui/PageHeader";
import {
    ArrowLeftRight,
    ChevronLeft,
    ChevronRight,
    Inbox,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import type { Transaction } from "../types/finance";
import {
    buildCalendarCells,
    formatDayLabel,
    formatMonthYear,
    groupTransactionsByDate,
    summarizeMonth,
    summarizeTransactions,
    toDateKey,
    WEEKDAY_LABELS,
    type CalendarView,
} from "../components/calendar/calendarUtils";
import {
    formatDisplayTime,
    formatSpacedINR,
    normalizeTransaction,
} from "../components/transactions/transactionUtils";

export interface CalendarPageProps {
    transactions?: Transaction[];
}

const formatAmount = (amount: number): string =>
    formatSpacedINR(amount).replace("₹", "").trim();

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
    const weekRows = Math.ceil(cells.length / 7);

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
        <div className="page-container font-inter space-y-5 text-stone-900 sm:space-y-6 lg:flex lg:h-[calc(100dvh-56px)] lg:flex-col lg:space-y-3 lg:overflow-hidden">
            <PageHeader
                title="Calendar"
                subtitle="Track your income and expenses by day."
                className="shrink-0"
            />

            <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_310px]">
                <section className="flex min-h-0 flex-col rounded-2xl border border-[#EAE5DA] bg-white p-3 shadow-2xs sm:p-4">
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-[#1C1917]">
                            {monthLabel}
                        </h2>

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

                    <div className="mt-2 shrink-0 grid grid-cols-7 gap-1 sm:gap-1.5 lg:mt-3">
                        {WEEKDAY_LABELS.map((day) => (
                            <span
                                key={day}
                                className="py-1 text-center text-[8.5px] font-semibold uppercase tracking-wide text-[#A8A29E] sm:text-[9.5px]"
                            >
                                {day}
                            </span>
                        ))}
                    </div>

                    <div
                        className="mt-1 grid min-h-0 flex-1 grid-cols-7 gap-1 sm:gap-1.5"
                        style={{ gridTemplateRows: `repeat(${weekRows}, minmax(0, 1fr))` }}
                    >
                        {cells.map((cell) => {
                            if (!cell.date) {
                                return (
                                    <div
                                        key={cell.key}
                                        className="h-full min-h-[54px] min-w-0 rounded-lg bg-[#FAF8F3]/70 sm:rounded-xl lg:min-h-0"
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
                                    className={`flex h-full min-h-[54px] min-w-0 cursor-pointer flex-col gap-1 overflow-hidden rounded-lg border p-1 text-left transition sm:rounded-xl sm:p-1.5 lg:min-h-0 ${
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
                                            <div className="flex flex-wrap gap-1 sm:hidden">
                                                {summary.income > 0 && (
                                                    <TrendingUp className="h-2.5 w-2.5 text-[#0B4F3A]" />
                                                )}
                                                {summary.expense > 0 && (
                                                    <TrendingDown className="h-2.5 w-2.5 text-[#A3201A]" />
                                                )}
                                            </div>
                                            <div className="hidden flex-wrap gap-x-1.5 text-[9px] font-semibold tabular-nums sm:flex">
                                                {summary.income > 0 && (
                                                    <span className="inline-flex items-center gap-0.5 text-[#0B4F3A]">
                                                        <TrendingUp className="h-2.5 w-2.5" />
                                                        {formatAmount(
                                                            summary.income
                                                        )}
                                                    </span>
                                                )}
                                                {summary.expense > 0 && (
                                                    <span className="inline-flex items-center gap-0.5 text-[#A3201A]">
                                                        <TrendingDown className="h-2.5 w-2.5" />
                                                        {formatAmount(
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
                                                          : "bg-[#F9E9E7] text-[#A3201A]"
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

                <div className="flex min-h-0 flex-col gap-3">
                    <section className="shrink-0 rounded-xl border border-[#EAE5DA] bg-white p-3 shadow-2xs">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <h2 className="text-xs font-semibold text-[#1C1917]">Monthly summary</h2>
                                <p className="mt-0.5 text-[10px] text-[#78716C]">{monthLabel}</p>
                            </div>
                            <span className="rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2 py-0.5 text-[9px] font-semibold text-[#57534E]">
                                {monthSummary.count} transactions
                            </span>
                        </div>
                        <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2">
                            <div>
                                <p className="text-[9px] font-medium uppercase tracking-wide text-[#78716C]">Income</p>
                                <p className="mt-0.5 text-xs font-bold tabular-nums text-[#0B4F3A]">{formatAmount(monthSummary.income)}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-medium uppercase tracking-wide text-[#78716C]">Expense</p>
                                <p className="mt-0.5 text-xs font-bold tabular-nums text-[#A3201A]">{formatAmount(monthSummary.expense)}</p>
                            </div>
                            <div className="border-t border-[#EFECE4] pt-2">
                                <p className="text-[9px] font-medium uppercase tracking-wide text-[#78716C]">Net</p>
                                <p className={`mt-0.5 text-xs font-bold tabular-nums ${monthSummary.net < 0 ? "text-[#A3201A]" : "text-[#0B4F3A]"}`}>
                                    {formatAmount(Math.abs(monthSummary.net))}
                                </p>
                            </div>
                            <div className="border-t border-[#EFECE4] pt-2">
                                <p className="text-[9px] font-medium uppercase tracking-wide text-[#78716C]">Savings</p>
                                <p className="mt-0.5 text-xs font-bold tabular-nums text-[#0B4F3A]">{formatAmount(Math.max(0, monthSummary.net))}</p>
                            </div>
                        </div>
                    </section>

                    <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#EAE5DA] bg-white p-3 shadow-2xs">
                        <div className="flex shrink-0 items-start justify-between gap-2">
                            <div>
                                <h2 className="text-xs font-semibold text-[#1C1917]">
                                    {selectedLabel}
                                </h2>
                                <p className="text-[10px] text-[#78716C]">
                                    {selectedItems.length} transaction
                                    {selectedItems.length === 1 ? "" : "s"}
                                </p>
                            </div>
                            {selectedItems.length > 0 && (
                                <span
                                    className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold tabular-nums ${
                                        selectedSummary.net < 0
                                            ? "text-[#A3201A]"
                                            : "text-[#0B4F3A]"
                                    }`}
                                >
                                    {selectedSummary.net < 0 ? (
                                        <TrendingDown className="h-3 w-3" />
                                    ) : (
                                        <TrendingUp className="h-3 w-3" />
                                    )}
                                    {formatAmount(selectedSummary.net)}
                                </span>
                            )}
                        </div>

                        {selectedItems.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-4 text-[11px] text-[#78716C]">
                                <Inbox className="h-4 w-4 text-[#C8C2B6]" />
                                <span>No transactions on this day.</span>
                            </div>
                        ) : (
                            <ul className="mt-2.5 min-h-0 flex-1 space-y-0.5 overflow-y-auto">
                                {selectedItems.map((tx) => {
                                    const isTransfer = tx.type === "transaction";
                                    const isIncome =
                                        !isTransfer &&
                                        (tx.amount > 0 || tx.type === "income");
                                    const Icon = isTransfer
                                        ? ArrowLeftRight
                                        : isIncome
                                          ? TrendingUp
                                          : TrendingDown;
                                    const iconBox = isTransfer
                                        ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                        : isIncome
                                          ? "bg-[#E4F1EA] text-[#0B4F3A]"
                                          : "bg-[#F9E9E7] text-[#A3201A]";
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
                                                className="flex items-center gap-2 rounded-lg px-1 py-1.5 transition hover:bg-[#FCFBF7]"
                                            >
                                                <span
                                                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md ${iconBox}`}
                                                >
                                                    <Icon className="h-3 w-3" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-[11px] font-semibold text-[#1C1917]">
                                                        {tx.title}
                                                    </p>
                                                    <p className="truncate text-[9.5px] text-[#78716C]">
                                                        {detail} ·{" "}
                                                        {formatDisplayTime(tx.time)}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                                                        isTransfer
                                                            ? "text-[#9A6B0A]"
                                                            : isIncome
                                                              ? "text-[#0B4F3A]"
                                                              : "text-[#A3201A]"
                                                    }`}
                                                >
                                                    {formatAmount(tx.amount)}
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        <div className="mt-2.5 grid shrink-0 grid-cols-2 gap-2 rounded-lg border border-[#EFECE4] bg-[#FCFBF7] p-2">
                            <div>
                                <p className="inline-flex items-center gap-1 text-[9px] text-[#A8A29E]">
                                    <TrendingUp className="h-3 w-3 text-[#0B4F3A]" />
                                    Income
                                </p>
                                <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#0B4F3A]">
                                    {formatAmount(selectedSummary.income)}
                                </p>
                            </div>
                            <div className="border-l border-[#EFECE4] pl-2">
                                <p className="inline-flex items-center gap-1 text-[9px] text-[#A8A29E]">
                                    <TrendingDown className="h-3 w-3 text-[#A3201A]" />
                                    Expense
                                </p>
                                <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#A3201A]">
                                    {formatAmount(selectedSummary.expense)}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default CalendarPage;
