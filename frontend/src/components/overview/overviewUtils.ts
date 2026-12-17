import type { AuthUser, Transaction, TransactionCategory } from "../../types/finance";
import {
    normalizeTransaction,
    parseDateToLocalDate,
} from "../transactions/transactionUtils";

export const MONEY_QUOTES = [
    "Beware of little expenses; a small leak will sink a great ship.",
    "Clarity on every rupee today makes tomorrow easier.",
] as const;

export const getTimeGreeting = (date: Date = new Date()): string => {
    const hour = date.getHours();
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 22) return "Good evening";
    return "Good night";
};

export const getDailyQuote = (date: Date = new Date()): string => {
    const dayIndex =
        Math.floor(date.getTime() / (1000 * 60 * 60 * 24)) % MONEY_QUOTES.length;
    return MONEY_QUOTES[dayIndex];
};

export const getTodayLabel = (date: Date = new Date()): string =>
    new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    }).format(date);

export const getLoginLabel = (user?: AuthUser | null): string => {
    const cleanUsername = user?.name?.trim().replace(/^@/, "") || "";
    return cleanUsername || user?.name?.trim() || "";
};

export interface OverviewStats {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
    savingsRate: number;
    transactionCount: number;
}

export interface CategorySpend {
    category: TransactionCategory;
    amount: number;
    count: number;
    percent: number;
}

export const computeOverviewStats = (
    transactions: Transaction[]
): OverviewStats => {
    const currentYear = new Date().getFullYear();
    let totalIncome = 0;
    let totalExpenses = 0;
    let transactionCount = 0;

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;

        const txDate = parseDateToLocalDate(tx.date);
        if (!txDate || txDate.getFullYear() !== currentYear) continue;

        transactionCount += 1;

        if (tx.amount > 0) {
            totalIncome += tx.amount;
        } else {
            totalExpenses += Math.abs(tx.amount);
        }
    }

    const netSavings = totalIncome - totalExpenses;
    const savingsRate =
        totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

    return {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        transactionCount,
    };
};

export const computeCategorySpending = (
    transactions: Transaction[]
): CategorySpend[] => {
    const currentYear = new Date().getFullYear();
    const totals = new Map<
        TransactionCategory,
        { amount: number; count: number }
    >();

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;
        if (tx.amount >= 0) continue;

        const txDate = parseDateToLocalDate(tx.date);
        if (!txDate || txDate.getFullYear() !== currentYear) continue;

        const entry = totals.get(tx.category) ?? { amount: 0, count: 0 };
        entry.amount += Math.abs(tx.amount);
        entry.count += 1;
        totals.set(tx.category, entry);
    }

    const expensesTotal = Array.from(totals.values()).reduce(
        (acc, entry) => acc + entry.amount,
        0
    );

    return Array.from(totals.entries())
        .map(([category, entry]) => ({
            category,
            amount: entry.amount,
            count: entry.count,
            percent:
                expensesTotal > 0
                    ? Math.round((entry.amount / expensesTotal) * 100)
                    : 0,
        }))
        .sort((a, b) => b.amount - a.amount);
};

const toTimestamp = (tx: Transaction): number =>
    parseDateToLocalDate(tx.date)?.getTime() ?? 0;

export const getRecentTransactions = (
    transactions: Transaction[],
    limit = 5
): Transaction[] =>
    [...transactions]
        .sort((a, b) => toTimestamp(b) - toTimestamp(a))
        .slice(0, limit);

export interface YearlyCashFlowRow {
    year: number;
    label: string;
    income: number;
    expense: number;
    net: number;
}

export const getYearlyCashFlow = (
    transactions: Transaction[],
    years = 6
): YearlyCashFlowRow[] => {
    const totals = new Map<number, { income: number; expense: number }>();

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;

        const txDate = parseDateToLocalDate(tx.date);
        if (!txDate) continue;

        const year = txDate.getFullYear();
        const entry = totals.get(year) ?? { income: 0, expense: 0 };

        if (tx.amount > 0) {
            entry.income += tx.amount;
        } else {
            entry.expense += Math.abs(tx.amount);
        }

        totals.set(year, entry);
    }

    return Array.from(totals.entries())
        .sort((a, b) => b[0] - a[0])
        .slice(0, years)
        .reverse()
        .map(([year, entry]) => ({
            year,
            label: String(year),
            income: entry.income,
            expense: entry.expense,
            net: entry.income - entry.expense,
        }));
};

export const formatShortMonthLabel = (label: string): string => {
    const parsed = Date.parse(`1 ${label}`);
    if (Number.isNaN(parsed)) return label;

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "2-digit",
    }).format(new Date(parsed));
};

export const normalizeOverviewTransactions = (
    transactions: Transaction[]
): Transaction[] => (transactions ?? []).map(normalizeTransaction);
