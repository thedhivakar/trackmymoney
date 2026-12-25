import type { Transaction, TransactionCategory } from "../../types/finance";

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
        const monthName = trimmedMonth
            .replace(/\b((?:19|20)\d{2})\b/, "")
            .replace(/,\s*$/, "")
            .trim();
        const monthYear =
            year !== "Unknown"
                ? year
                : /\b((?:19|20)\d{2})\b/.exec(trimmedMonth)?.[1] ?? "";
        if (!monthName) return "Unknown";
        return monthYear ? `${monthName}, ${monthYear}` : monthName;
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
        // Transfers between own accounts carry no income/expense weight.
        if (tx.type === "transaction") continue;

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

export const getPeriodLabel = (year: string, month: string): string => {
    if (month !== "all") return month;
    if (year !== "all") return year;
    return "All time";
};

export const shiftMonthLabel = (
    label: string,
    offset: number
): string | null => {
    const parsed = Date.parse(`1 ${label}`);
    if (Number.isNaN(parsed)) return null;

    const date = new Date(parsed);
    date.setMonth(date.getMonth() + offset);

    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
    })
        .format(date)
        .replace(" ", ", ");
};

export interface ReportStats {
    income: number;
    expense: number;
    net: number;
    savingsRate: number;
    transactionCount: number;
    monthCount: number;
    averageMonthlyExpense: number;
    averageExpense: number;
}

export const computeReportStats = (
    transactions: Transaction[]
): ReportStats => {
    let income = 0;
    let expense = 0;
    let expenseCount = 0;
    let transactionCount = 0;
    const months = new Set<string>();

    for (const tx of transactions) {
        if (tx.type === "transaction") continue;
        transactionCount += 1;

        const abs = Math.abs(tx.amount);
        const isIncome = tx.amount > 0 || tx.type === "income";

        if (isIncome) {
            income += abs;
        } else {
            expense += abs;
            expenseCount += 1;
        }

        months.add(normalizeMonthLabel(tx));
    }

    const net = income - expense;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;
    const monthCount = Math.max(1, months.size);

    return {
        income,
        expense,
        net,
        savingsRate,
        transactionCount,
        monthCount,
        averageMonthlyExpense: expense / monthCount,
        averageExpense: expenseCount > 0 ? expense / expenseCount : 0,
    };
};

export interface StatDeltas {
    income: number | null;
    expense: number | null;
    net: number | null;
    savingsRate: number | null;
}

const percentChange = (current: number, previous: number): number | null => {
    if (previous === 0) return null;
    return Math.round(((current - previous) / Math.abs(previous)) * 100);
};

export const computeStatDeltas = (
    current: ReportStats,
    previous: ReportStats
): StatDeltas => ({
    income: percentChange(current.income, previous.income),
    expense: percentChange(current.expense, previous.expense),
    net: percentChange(current.net, previous.net),
    savingsRate:
        current.income > 0 && previous.income > 0
            ? current.savingsRate - previous.savingsRate
            : null,
});

export interface CategoryBreakdownRow {
    category: TransactionCategory;
    amount: number;
    count: number;
    percent: number;
    average: number;
    previousAmount: number;
    changePercent: number | null;
}

const sumExpensesByCategory = (
    transactions: Transaction[]
): Map<TransactionCategory, { amount: number; count: number }> => {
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

    return totals;
};

export const computeCategoryBreakdown = (
    transactions: Transaction[],
    previousTransactions: Transaction[] = []
): CategoryBreakdownRow[] => {
    const current = sumExpensesByCategory(transactions);
    const previous = sumExpensesByCategory(previousTransactions);
    const total = Array.from(current.values()).reduce(
        (acc, entry) => acc + entry.amount,
        0
    );

    return Array.from(current.entries())
        .map(([category, entry]) => {
            const previousAmount = previous.get(category)?.amount ?? 0;

            return {
                category,
                amount: entry.amount,
                count: entry.count,
                percent:
                    total > 0
                        ? Math.round((entry.amount / total) * 100)
                        : 0,
                average: entry.count > 0 ? entry.amount / entry.count : 0,
                previousAmount,
                changePercent: percentChange(entry.amount, previousAmount),
            };
        })
        .sort((a, b) => b.amount - a.amount);
};

export interface TopExpenseRow {
    id: string;
    title: string;
    subtitle: string;
    category: TransactionCategory;
    account: string;
    date: string;
    amount: number;
}

export const getTopExpenses = (
    transactions: Transaction[],
    limit = 5
): TopExpenseRow[] =>
    transactions
        .filter((tx) => tx.type !== "transaction" && tx.amount < 0)
        .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
        .slice(0, limit)
        .map((tx) => ({
            id: tx.id,
            title: tx.title,
            subtitle: tx.subtitle,
            category: tx.category,
            account: tx.account,
            date: tx.date,
            amount: Math.abs(tx.amount),
        }));

export interface CashFlowMonthRow extends MonthlySummaryRow {
    savingsRate: number;
    expenseChange: number | null;
}

export const buildCashFlowRows = (
    rows: MonthlySummaryRow[]
): CashFlowMonthRow[] =>
    rows.map((row, index) => {
        const previousRow = rows[index + 1];

        return {
            ...row,
            savingsRate:
                row.income > 0 ? Math.round((row.net / row.income) * 100) : 0,
            expenseChange: previousRow
                ? percentChange(row.expense, previousRow.expense)
                : null,
        };
    });

export type ReportInsightTone =
    | "positive"
    | "warning"
    | "neutral"
    | "info";

export type ReportInsightIcon =
    | "savings"
    | "trend"
    | "category"
    | "calendar"
    | "receipt";

export interface ReportInsight {
    id: string;
    tone: ReportInsightTone;
    icon: ReportInsightIcon;
    title: string;
    detail: string;
}

export interface ReportInsightInput {
    stats: ReportStats;
    deltas: StatDeltas | null;
    previousLabel: string;
    categories: CategoryBreakdownRow[];
    topExpenses: TopExpenseRow[];
    cashFlowRows: CashFlowMonthRow[];
}

export const buildReportInsights = ({
    stats,
    deltas,
    previousLabel,
    categories,
    topExpenses,
    cashFlowRows,
}: ReportInsightInput): ReportInsight[] => {
    if (stats.transactionCount === 0) {
        return [
            {
                id: "no-data",
                tone: "info",
                icon: "receipt",
                title: "No data for this period",
                detail: "Add transactions or widen the filters to unlock insights.",
            },
        ];
    }

    const insights: ReportInsight[] = [];

    if (stats.savingsRate >= 30) {
        insights.push({
            id: "savings-rate",
            tone: "positive",
            icon: "savings",
            title: "Healthy savings rate",
            detail: `You kept ${stats.savingsRate}% of income this period.`,
        });
    } else if (stats.savingsRate >= 10) {
        insights.push({
            id: "savings-rate",
            tone: "neutral",
            icon: "savings",
            title: "Steady savings rate",
            detail: `${stats.savingsRate}% of income was saved. Aim for 20% or more.`,
        });
    } else if (stats.savingsRate >= 0) {
        insights.push({
            id: "savings-rate",
            tone: "warning",
            icon: "savings",
            title: "Savings are thin",
            detail: `Only ${stats.savingsRate}% of income was left over. Trim your top category to improve it.`,
        });
    } else {
        insights.push({
            id: "savings-rate",
            tone: "warning",
            icon: "savings",
            title: "Spending exceeds income",
            detail: `Expenses ran ${formatSpacedINR(stats.net)} over income this period.`,
        });
    }

    if (deltas && deltas.expense !== null && previousLabel) {
        if (deltas.expense > 0) {
            insights.push({
                id: "expense-trend",
                tone: "warning",
                icon: "trend",
                title: `Spending up ${deltas.expense}%`,
                detail: `Compared with ${previousLabel}.`,
            });
        } else if (deltas.expense < 0) {
            insights.push({
                id: "expense-trend",
                tone: "positive",
                icon: "trend",
                title: `Spending down ${Math.abs(deltas.expense)}%`,
                detail: `Compared with ${previousLabel}.`,
            });
        }
    }

    const topCategory = categories[0];
    if (topCategory) {
        insights.push({
            id: "top-category",
            tone: "info",
            icon: "category",
            title: `${topCategory.category} leads spending`,
            detail: `${topCategory.percent}% of spend · ${formatSpacedINR(
                topCategory.amount
            )} across ${topCategory.count} transaction${
                topCategory.count === 1 ? "" : "s"
            }.`,
        });
    }

    if (cashFlowRows.length > 1) {
        const bestMonth = cashFlowRows.reduce((best, row) =>
            row.net > best.net ? row : best
        );

        if (bestMonth.net > 0) {
            insights.push({
                id: "best-month",
                tone: "positive",
                icon: "calendar",
                title: `Best month: ${bestMonth.month}`,
                detail: `Closed with ${formatSpacedINR(bestMonth.net)} net savings.`,
            });
        } else {
            insights.push({
                id: "best-month",
                tone: "warning",
                icon: "calendar",
                title: "No surplus month yet",
                detail: `Best result was ${bestMonth.month}, still ${formatSpacedINR(
                    bestMonth.net
                )} short of breaking even.`,
            });
        }
    }

    const largest = topExpenses[0];
    if (largest) {
        insights.push({
            id: "largest-expense",
            tone: "neutral",
            icon: "receipt",
            title: "Largest single expense",
            detail: `${largest.title} · ${formatSpacedINR(largest.amount)}.`,
        });
    }

    return insights.slice(0, 5);
};

const escapeCsv = (value: unknown): string => {
    const text = value == null ? "" : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const moneyValue = (value: number): string => String(Math.round(value));

export interface ReportCsvInput {
    periodLabel: string;
    stats: ReportStats;
    cashFlowRows: CashFlowMonthRow[];
    categories: CategoryBreakdownRow[];
    topExpenses: TopExpenseRow[];
    generatedAt?: Date;
}

export const buildReportCsv = ({
    periodLabel,
    stats,
    cashFlowRows,
    categories,
    topExpenses,
    generatedAt = new Date(),
}: ReportCsvInput): string => {
    const lines: string[][] = [
        ["Financial Report"],
        ["Period", periodLabel],
        ["Generated", generatedAt.toLocaleString("en-IN")],
        [],
        ["Summary"],
        ["Metric", "Value"],
        ["Total Income", moneyValue(stats.income)],
        ["Total Expenses", moneyValue(stats.expense)],
        ["Net Savings", moneyValue(stats.net)],
        ["Savings Rate (%)", String(stats.savingsRate)],
        ["Transactions", String(stats.transactionCount)],
        ["Average Monthly Expense", moneyValue(stats.averageMonthlyExpense)],
        [],
        ["Monthly Cash Flow"],
        [
            "Month",
            "Income",
            "Expense",
            "Net",
            "Savings Rate (%)",
            "MoM Expense Change (%)",
        ],
        ...cashFlowRows.map((row) => [
            row.month,
            moneyValue(row.income),
            moneyValue(row.expense),
            moneyValue(row.net),
            String(row.savingsRate),
            row.expenseChange === null ? "" : String(row.expenseChange),
        ]),
        [],
        ["Spending by Category"],
        [
            "Category",
            "Amount",
            "Share (%)",
            "Transactions",
            "Average",
            "Change (%)",
        ],
        ...categories.map((row) => [
            row.category,
            moneyValue(row.amount),
            String(row.percent),
            String(row.count),
            moneyValue(row.average),
            row.changePercent === null ? "" : String(row.changePercent),
        ]),
        [],
        ["Top Expenses"],
        ["Date", "Title", "Category", "Account", "Amount"],
        ...topExpenses.map((row) => [
            row.date,
            row.title,
            row.category,
            row.account,
            moneyValue(row.amount),
        ]),
    ];

    return lines.map((row) => row.map(escapeCsv).join(",")).join("\n");
};

export const downloadCsvFile = (content: string, filename: string): void => {
    const blob = new Blob([`\uFEFF${content}`], {
        type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
