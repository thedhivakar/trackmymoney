import type { Transaction } from "../../types/finance";
import { parseDateToLocalDate } from "../transactions/transactionUtils";

export const WEEKDAY_LABELS = [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
] as const;

export interface CalendarView {
    year: number;
    month: number;
}

export interface CalendarCell {
    key: string;
    date: Date | null;
}

export interface CalendarSummary {
    income: number;
    expense: number;
    net: number;
    count: number;
}

const pad2 = (value: number): string => String(value).padStart(2, "0");

export const toDateKey = (date: Date): string =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const formatMonthYear = (view: CalendarView): string =>
    new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
    }).format(new Date(view.year, view.month, 1));

export const formatDayLabel = (date: Date): string =>
    new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(date);

export const formatTodayLabel = (date: Date): string =>
    new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    }).format(date);

export const buildCalendarCells = (view: CalendarView): CalendarCell[] => {
    const firstOfMonth = new Date(view.year, view.month, 1);
    const leadingBlanks = firstOfMonth.getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const cells: CalendarCell[] = [];

    for (let index = 0; index < leadingBlanks; index += 1) {
        cells.push({ key: `lead-${index}`, date: null });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        const date = new Date(view.year, view.month, day);
        cells.push({ key: toDateKey(date), date });
    }

    while (cells.length % 7 !== 0) {
        cells.push({ key: `trail-${cells.length}`, date: null });
    }

    return cells;
};

export const groupTransactionsByDate = (
    transactions: Transaction[]
): Map<string, Transaction[]> => {
    const grouped = new Map<string, Transaction[]>();

    for (const tx of transactions) {
        const date = parseDateToLocalDate(tx.date);
        if (!date) continue;

        const key = toDateKey(date);
        const existing = grouped.get(key);
        if (existing) {
            existing.push(tx);
        } else {
            grouped.set(key, [tx]);
        }
    }

    for (const items of grouped.values()) {
        items.sort((a, b) => (b.time || "").localeCompare(a.time || ""));
    }

    return grouped;
};

export const summarizeTransactions = (
    transactions: Transaction[]
): CalendarSummary => {
    let income = 0;
    let expense = 0;

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;

        const value = Math.abs(tx.amount);
        if (tx.amount > 0 || tx.type === "income") {
            income += value;
        } else {
            expense += value;
        }
    }

    return {
        income,
        expense,
        net: income - expense,
        count: transactions.length,
    };
};

export const summarizeMonth = (
    transactions: Transaction[],
    view: CalendarView
): CalendarSummary => {
    let income = 0;
    let expense = 0;
    let count = 0;

    for (const tx of transactions) {
        const date = parseDateToLocalDate(tx.date);
        if (
            !date ||
            date.getFullYear() !== view.year ||
            date.getMonth() !== view.month
        ) {
            continue;
        }

        count += 1;
        if (tx.type === "transaction") continue;

        const value = Math.abs(tx.amount);
        if (tx.amount > 0 || tx.type === "income") {
            income += value;
        } else {
            expense += value;
        }
    }

    return { income, expense, net: income - expense, count };
};
