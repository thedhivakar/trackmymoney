import type { Transaction } from "../../types/finance";

export interface YearMonthCashFlowRow {
    key: string;
    label: string;
    shortLabel: string;
    income: number;
    expense: number;
    net: number;
    hasData: boolean;
}

const pad2 = (value: number): string => String(value).padStart(2, "0");

export const toYearMonthKey = (date: Date): string =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;

const formatMonthLabel = (date: Date): string =>
    new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" })
        .format(date)
        .replace(" ", ", ");

const formatShortMonthLabel = (date: Date): string =>
    new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" }).format(
        date
    );

const getTransactionDate = (tx: Transaction): Date | null => {
    const trimmed = tx.date?.trim();
    if (trimmed) {
        const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
        if (iso) {
            const date = new Date(
                Number(iso[1]),
                Number(iso[2]) - 1,
                Number(iso[3])
            );
            if (!Number.isNaN(date.getTime())) return date;
        }

        const parsed = Date.parse(trimmed);
        if (!Number.isNaN(parsed)) return new Date(parsed);
    }

    const monthMatch = tx.month?.match(/\b((?:19|20)\d{2})\b/);
    if (monthMatch) {
        const monthName = tx.month.replace(/\b((?:19|20)\d{2})\b/, "").trim();
        const parsedMonth = Date.parse(`${monthName || "January"} 1, ${monthMatch[1]}`);
        if (!Number.isNaN(parsedMonth)) return new Date(parsedMonth);
    }

    return null;
};

/**
 * Builds exactly 12 monthly bars for a calendar year.
 * Months before the account start date and months without transactions are
 * returned as empty, disabled bars.
 */
export const buildYearlyCashFlowBars = (
    transactions: Transaction[],
    year: number,
    accountStart?: string | Date | null
): YearMonthCashFlowRow[] => {
    const totals = new Map<number, { income: number; expense: number }>();

    for (const tx of transactions ?? []) {
        if (tx.type === "transaction") continue;
        const date = getTransactionDate(tx);
        if (!date || date.getFullYear() !== year) continue;

        const month = date.getMonth();
        const entry = totals.get(month) ?? { income: 0, expense: 0 };
        const amount = Math.abs(tx.amount);
        const isIncome = tx.amount > 0 || tx.type === "income";

        if (isIncome) entry.income += amount;
        else entry.expense += amount;
        totals.set(month, entry);
    }

    let startMonth = 0;
    if (accountStart) {
        const start =
            accountStart instanceof Date
                ? accountStart
                : new Date(accountStart);
        if (!Number.isNaN(start.getTime()) && start.getFullYear() === year) {
            startMonth = start.getMonth();
        } else if (
            !Number.isNaN(start.getTime()) &&
            start.getFullYear() > year
        ) {
            startMonth = 12;
        }
    }

    return Array.from({ length: 12 }, (_, month) => {
        const date = new Date(year, month, 1);
        const entry = totals.get(month) ?? { income: 0, expense: 0 };
        const isAvailable = month >= startMonth && entry.income + entry.expense > 0;

        return {
            key: toYearMonthKey(date),
            label: formatMonthLabel(date),
            shortLabel: formatShortMonthLabel(date),
            income: isAvailable ? entry.income : 0,
            expense: isAvailable ? entry.expense : 0,
            net: isAvailable ? entry.income - entry.expense : 0,
            hasData: isAvailable,
        };
    });
};

export const getLatestTransactionYear = (
    transactions: Transaction[]
): number => {
    let latest = new Date().getFullYear();

    for (const tx of transactions ?? []) {
        const date = getTransactionDate(tx);
        if (date && date.getFullYear() > latest) latest = date.getFullYear();
    }

    return latest;
};
