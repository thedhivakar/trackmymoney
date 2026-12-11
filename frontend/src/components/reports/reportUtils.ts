import type { Transaction } from "../../types/finance";

export const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.abs(value)
    );

export const formatSpacedINR = (amount: number): string => `₹${formatINR(amount)}`;

export const extractYear = (tx: Transaction): string => {
    const dateMatch = tx.date?.match(/\b((?:19|20)\d{2})\b/);
    if (dateMatch) return dateMatch[1];

    const monthMatch = tx.month?.match(/\b((?:19|20)\d{2})\b/);
    if (monthMatch) return monthMatch[1];

    return "Unknown";
};

export const normalizeMonthLabel = (tx: Transaction): string => {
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

export const parseMonthTimestamp = (label: string): number => {
    const parsed = Date.parse(`1 ${label}`);
    return Number.isNaN(parsed) ? 0 : parsed;
};

export interface MonthlySummaryRow {
    month: string;
    income: number;
    expense: number;
    count: number;
    net: number;
}

export const buildMonthlySummary = (
    transactions: Transaction[]
): MonthlySummaryRow[] => {
    const monthMap = new Map<
        string,
        { income: number; expense: number; count: number }
    >();

    for (const tx of transactions) {
        const abs = Math.abs(tx.amount);
        const isIncome = tx.amount > 0 || tx.type === "income";
        const monthKey = normalizeMonthLabel(tx);
        const entry = monthMap.get(monthKey) ?? {
            income: 0,
            expense: 0,
            count: 0,
        };

        if (isIncome) entry.income += abs;
        else entry.expense += abs;
        entry.count += 1;
        monthMap.set(monthKey, entry);
    }

    return Array.from(monthMap.entries())
        .map(([month, data]) => ({
            month,
            ...data,
            net: data.income - data.expense,
        }))
        .sort(
            (a, b) => parseMonthTimestamp(b.month) - parseMonthTimestamp(a.month)
        );
};
