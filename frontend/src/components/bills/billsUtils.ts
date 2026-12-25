import type { Transaction, TransactionCategory } from "../../types/finance";
import {
    isRecurringTransaction,
    parseDateToLocalDate,
    toDateInputValue,
} from "../transactions/transactionUtils";

export type BillFrequency = "weekly" | "monthly" | "quarterly" | "yearly";
export type BillKind = "bill" | "subscription" | "recurring";
export type BillStatus = "overdue" | "due-soon" | "upcoming";

export interface BillItem {
    id: string;
    title: string;
    amount: number;
    category: TransactionCategory;
    account: string;
    frequency: BillFrequency;
    nextDue: string;
    kind: BillKind;
    notes?: string;
    source: "manual" | "detected";
    occurrences?: number;
    lastPaid?: string;
}

export interface BillDraft {
    title: string;
    amount: number;
    category: TransactionCategory;
    account: string;
    frequency: BillFrequency;
    nextDue: string;
    kind: BillKind;
    notes?: string;
}

export interface BillSummary {
    activeCount: number;
    monthlyOutflow: number;
    dueCount: number;
    dueAmount: number;
    overdueCount: number;
    overdueAmount: number;
    subscriptionCount: number;
}

export const DEFAULT_BILLS_STORAGE_KEY = "trackmymoney:bills:v1";

export const BILL_FREQUENCIES: {
    value: BillFrequency;
    label: string;
    days: number;
}[] = [
    { value: "weekly", label: "Weekly", days: 7 },
    { value: "monthly", label: "Monthly", days: 30 },
    { value: "quarterly", label: "Quarterly", days: 90 },
    { value: "yearly", label: "Yearly", days: 365 },
];

export const BILL_CATEGORIES: TransactionCategory[] = [
    "Bills & Utilities",
    "Entertainment",
    "Shopping",
    "Health",
    "Learning",
    "Groceries",
    "Travel",
];

export const BILL_STATUS_LABELS: Record<BillStatus, string> = {
    overdue: "Overdue",
    "due-soon": "Due soon",
    upcoming: "Upcoming",
};

export const normalizeBillTitle = (title: string): string =>
    title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

export const getFrequencyDays = (frequency: BillFrequency): number =>
    BILL_FREQUENCIES.find((item) => item.value === frequency)?.days ?? 30;

export const formatFrequency = (frequency: BillFrequency): string =>
    BILL_FREQUENCIES.find((item) => item.value === frequency)?.label ??
    "Monthly";

const isBillFrequency = (value: unknown): value is BillFrequency =>
    BILL_FREQUENCIES.some((item) => item.value === value);

const isBillCategory = (value: unknown): value is TransactionCategory =>
    typeof value === "string" &&
    BILL_CATEGORIES.includes(value as TransactionCategory);

export const loadManualBills = (storageKey: string): BillItem[] => {
    if (typeof window === "undefined") return [];
    const seededIds = new Set(["bill-rent", "bill-netflix", "bill-broadband"]);

    try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];

        return parsed
            .filter((item): item is Record<string, unknown> => {
                if (!item || typeof item !== "object") return false;
                if (typeof item.id === "string" && seededIds.has(item.id)) return false;
                return (
                    typeof item.title === "string" &&
                    typeof item.amount === "number" &&
                    Number.isFinite(item.amount)
                );
            })
            .map((item) => ({
                id:
                    typeof item.id === "string"
                        ? item.id
                        : `bill-${Date.now()}`,
                title: String(item.title).trim(),
                amount: Math.abs(Number(item.amount)),
                category: isBillCategory(item.category)
                    ? item.category
                    : "Bills & Utilities",
                account:
                    typeof item.account === "string" && item.account.trim()
                        ? item.account.trim()
                        : "Unspecified account",
                frequency: isBillFrequency(item.frequency)
                    ? item.frequency
                    : "monthly",
                nextDue:
                    typeof item.nextDue === "string" && item.nextDue
                        ? item.nextDue
                        : toDateInputValue(),
                kind:
                    item.kind === "subscription"
                        ? "subscription"
                        : item.kind === "recurring"
                          ? "recurring"
                          : "bill",
                notes: typeof item.notes === "string" ? item.notes : undefined,
                lastPaid:
                    typeof item.lastPaid === "string"
                        ? item.lastPaid
                        : undefined,
                source: "manual" as const,
            }));
    } catch {
        return [];
    }
};

export const persistManualBills = (
    storageKey: string,
    bills: BillItem[]
): string | null => {
    if (typeof window === "undefined") return null;
    try {
        window.localStorage.setItem(storageKey, JSON.stringify(bills));
        return null;
    } catch (error) {
        return error instanceof Error
            ? error.message
            : "Unable to save bills locally.";
    }
};

export const addDays = (date: Date, days: number): Date => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
};

const getStartOfDay = (date: Date): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const getBillStatus = (bill: BillItem, now: Date = new Date()) => {
    const dueDate = parseDateToLocalDate(bill.nextDue);
    if (!dueDate) return "upcoming" as BillStatus;

    const diffDays = Math.round(
        (getStartOfDay(dueDate).getTime() - getStartOfDay(now).getTime()) /
            86_400_000
    );

    if (diffDays < 0) return "overdue" as BillStatus;
    if (diffDays <= 7) return "due-soon" as BillStatus;
    return "upcoming" as BillStatus;
};

export const isPaidThisMonth = (bill: BillItem, now: Date = new Date()) => {
    const lastPaid = parseDateToLocalDate(bill.lastPaid ?? "");
    if (!lastPaid) return false;
    return (
        lastPaid.getFullYear() === now.getFullYear() &&
        lastPaid.getMonth() === now.getMonth()
    );
};

const inferKind = (transaction: Transaction): BillKind => {
    const hint =
        `${transaction.title} ${transaction.subtitle} ${transaction.notes ?? ""} ${(transaction.tags ?? []).join(" ")}`.toLowerCase();

    return /subscription|netflix|spotify|prime|hotstar|icloud|google one|patreon|membership|plan/.test(
        hint
    )
        ? "subscription"
        : "bill";
};

const inferFrequency = (timestamps: number[]): BillFrequency => {
    if (timestamps.length < 2) return "monthly";

    const gaps: number[] = [];
    for (let index = 1; index < timestamps.length; index += 1) {
        const gap =
            (timestamps[index] - timestamps[index - 1]) / 86_400_000;
        if (gap > 0) gaps.push(gap);
    }
    if (gaps.length === 0) return "monthly";

    const average =
        gaps.reduce((total, gap) => total + gap, 0) / gaps.length;
    if (average <= 10) return "weekly";
    if (average <= 45) return "monthly";
    if (average <= 120) return "quarterly";
    return "yearly";
};

/**
 * Groups recurring expenses into bills/subscriptions so the page stays useful
 * even before the backend exposes a dedicated bills model.
 */
export const deriveBillsFromTransactions = (
    transactions: Transaction[]
): BillItem[] => {
    const groups = new Map<string, Transaction[]>();

    for (const transaction of transactions) {
        if (transaction.type !== "expense") continue;
        if (!isRecurringTransaction(transaction)) continue;

        const key = normalizeBillTitle(transaction.title) || "recurring";
        const group = groups.get(key) ?? [];
        group.push(transaction);
        groups.set(key, group);
    }

    return Array.from(groups.entries()).map(([key, group]) => {
        const sorted = group.slice().sort((a, b) => {
            const dateA = parseDateToLocalDate(a.date)?.getTime() ?? 0;
            const dateB = parseDateToLocalDate(b.date)?.getTime() ?? 0;
            return dateA - dateB;
        });
        const latest = sorted[sorted.length - 1];
        const timestamps = sorted
            .map((tx) => parseDateToLocalDate(tx.date)?.getTime())
            .filter((value): value is number => typeof value === "number");
        const frequency = inferFrequency(timestamps);
        const lastPaidDate =
            parseDateToLocalDate(latest.date) ?? new Date();
        const nextDue = addDays(lastPaidDate, getFrequencyDays(frequency));

        return {
            id: `detected-${key}`,
            title: latest.title.trim() || "Recurring payment",
            amount: Math.abs(latest.amount),
            category: isBillCategory(latest.category)
                ? latest.category
                : "Bills & Utilities",
            account: latest.account || "Unspecified account",
            frequency,
            nextDue: toDateInputValue(nextDue),
            kind: inferKind(latest),
            notes: latest.notes,
            source: "detected" as const,
            occurrences: sorted.length,
            lastPaid: toDateInputValue(lastPaidDate),
        };
    });
};

export const getBillSummary = (bills: BillItem[]): BillSummary => {
    const now = new Date();
    let monthlyOutflow = 0;
    let dueCount = 0;
    let dueAmount = 0;
    let overdueCount = 0;
    let overdueAmount = 0;
    let subscriptionCount = 0;

    for (const bill of bills) {
        const status = getBillStatus(bill, now);
        const factor =
            bill.frequency === "weekly"
                ? 52 / 12
                : bill.frequency === "quarterly"
                  ? 1 / 3
                  : bill.frequency === "yearly"
                    ? 1 / 12
                    : 1;

        monthlyOutflow += bill.amount * factor;
        if (status === "due-soon") {
            dueCount += 1;
            dueAmount += bill.amount;
        }
        if (status === "overdue") {
            overdueCount += 1;
            overdueAmount += bill.amount;
        }
        if (bill.kind === "subscription") subscriptionCount += 1;
    }

    return {
        activeCount: bills.length,
        monthlyOutflow: Math.round(monthlyOutflow),
        dueCount,
        dueAmount: Math.round(dueAmount),
        overdueCount,
        overdueAmount: Math.round(overdueAmount),
        subscriptionCount,
    };
};
