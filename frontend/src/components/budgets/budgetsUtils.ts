import type { Transaction, TransactionCategory } from "../../types/finance";
import {
    ALL_CATEGORIES,
    formatSpacedINR,
    parseDateToLocalDate,
} from "../transactions/transactionUtils";

export interface Budget {
    id: string;
    category: TransactionCategory;
    limit: number;
}

export interface BudgetDraft {
    category: TransactionCategory;
    limit: number;
}

export type BudgetStatus = "safe" | "warning" | "over";

export interface BudgetProgress {
    spent: number;
    remaining: number;
    percent: number;
    status: BudgetStatus;
}

export interface BudgetStats {
    totalBudget: number;
    totalSpent: number;
    remaining: number;
    overCount: number;
    categoryCount: number;
}

export const DEFAULT_BUDGETS_STORAGE_KEY = "tmm_budgets_v1";

export const BUDGETABLE_CATEGORIES: TransactionCategory[] = ALL_CATEGORIES.filter(
    (category) => category !== "Income" && category !== "Freelance"
);

export const DEFAULT_BUDGETS: Budget[] = [
    { id: "budget-food-dining", category: "Food & Dining", limit: 12000 },
    { id: "budget-groceries", category: "Groceries", limit: 8000 },
    { id: "budget-bills-utilities", category: "Bills & Utilities", limit: 7000 },
    { id: "budget-travel", category: "Travel", limit: 5000 },
    { id: "budget-shopping", category: "Shopping", limit: 6000 },
    { id: "budget-entertainment", category: "Entertainment", limit: 3000 },
];

export const BUDGET_INPUT_CLASSES =
    "h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none";

export { formatSpacedINR };

const slugify = (value: string): string =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "category";

export const createBudgetId = (category: TransactionCategory): string =>
    `budget-${slugify(category)}`;

export const getCurrentMonthLabel = (date: Date = new Date()): string =>
    new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
        date
    );

const isInCurrentMonth = (transaction: Transaction, now: Date): boolean => {
    const parsed = parseDateToLocalDate(transaction.date);
    if (parsed) {
        return (
            parsed.getFullYear() === now.getFullYear() &&
            parsed.getMonth() === now.getMonth()
        );
    }
    return transaction.month === getCurrentMonthLabel(now);
};

/**
 * Sums this month's expenses per category. Income rows are ignored.
 */
export const getMonthlySpendingByCategory = (
    transactions: Transaction[],
    now: Date = new Date()
): Map<TransactionCategory, number> => {
    const totals = new Map<TransactionCategory, number>();

    for (const transaction of transactions) {
        if (transaction.type === "transaction") continue;
        if (transaction.amount >= 0) continue;
        if (!isInCurrentMonth(transaction, now)) continue;

        totals.set(
            transaction.category,
            (totals.get(transaction.category) ?? 0) + Math.abs(transaction.amount)
        );
    }

    return totals;
};

export const getBudgetProgress = (
    budget: Budget,
    spent: number
): BudgetProgress => {
    const percent =
        budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;

    let status: BudgetStatus = "safe";
    if (spent > budget.limit) status = "over";
    else if (percent >= 80) status = "warning";

    return {
        spent,
        remaining: budget.limit - spent,
        percent,
        status,
    };
};

export const getBudgetStats = (
    budgets: Budget[],
    spending: Map<TransactionCategory, number>
): BudgetStats => {
    let totalBudget = 0;
    let totalSpent = 0;
    let overCount = 0;

    for (const budget of budgets) {
        totalBudget += budget.limit;
        const spent = spending.get(budget.category) ?? 0;
        totalSpent += spent;
        if (spent > budget.limit) overCount += 1;
    }

    return {
        totalBudget,
        totalSpent,
        remaining: totalBudget - totalSpent,
        overCount,
        categoryCount: budgets.length,
    };
};

export interface UnbudgetedSpend {
    category: TransactionCategory;
    amount: number;
}

export const getUnbudgetedSpending = (
    budgets: Budget[],
    spending: Map<TransactionCategory, number>
): UnbudgetedSpend[] => {
    const budgeted = new Set(budgets.map((budget) => budget.category));

    return Array.from(spending.entries())
        .filter(([category, amount]) => !budgeted.has(category) && amount > 0)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount);
};

export const loadBudgets = (storageKey: string): Budget[] => {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return DEFAULT_BUDGETS;

        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return DEFAULT_BUDGETS;

        const budgets = parsed
            .map((item) => {
                if (!item || typeof item !== "object") return null;
                const record = item as Record<string, unknown>;
                const category = record.category;
                const limit = Number(record.limit);

                if (
                    typeof category !== "string" ||
                    !BUDGETABLE_CATEGORIES.includes(
                        category as TransactionCategory
                    ) ||
                    !Number.isFinite(limit) ||
                    limit <= 0
                ) {
                    return null;
                }

                return {
                    id:
                        typeof record.id === "string" && record.id
                            ? record.id
                            : createBudgetId(category as TransactionCategory),
                    category: category as TransactionCategory,
                    limit: Math.round(limit),
                } satisfies Budget;
            })
            .filter((item): item is Budget => item !== null);

        return budgets;
    } catch {
        return DEFAULT_BUDGETS;
    }
};

/**
 * Persists budgets and returns a human-readable error, if any.
 */
export const persistBudgets = (
    storageKey: string,
    budgets: Budget[]
): string | null => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(budgets));
        window.dispatchEvent(new Event("tmm:finance-storage"));
        return null;
    } catch {
        return "Your browser storage is full or unavailable.";
    }
};
