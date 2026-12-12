import type { AuthUser, Transaction, TransactionCategory } from "../../types/finance";
import {
    buildMonthlySummary,
    type MonthlySummaryRow,
} from "../reports/reportUtils";
import {
    normalizeTransaction,
    parseDateToLocalDate,
} from "../transactions/transactionUtils";

export const MONEY_QUOTES = [
    "Do not save what is left after spending, but spend what is left after saving.",
    "Small daily habits with money compound into lasting freedom.",
    "A budget is telling your money where to go instead of wondering where it went.",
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
    const cleanUsername = user?.username?.trim().replace(/^@/, "") || "";
    return cleanUsername ? `@${cleanUsername}` : user?.name?.trim() || "";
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
    let totalIncome = 0;
    let totalExpenses = 0;

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;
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
        transactionCount: transactions.length,
    };
};

export const computeCategorySpending = (
    transactions: Transaction[]
): CategorySpend[] => {
    const totals = new Map<
        TransactionCategory,
        { amount: number; count: number }
    >();

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;
        if (tx.amount >= 0) continue;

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

export const getMonthlyCashFlow = (
    transactions: Transaction[],
    months = 6
): MonthlySummaryRow[] =>
    buildMonthlySummary(transactions).slice(0, months).reverse();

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
