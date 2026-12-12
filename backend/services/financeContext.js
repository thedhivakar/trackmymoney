const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

export const CATEGORY_LIST = [
    "Health",
    "Freelance",
    "Food & Dining",
    "Learning",
    "Travel",
    "Entertainment",
    "Groceries",
    "Bills & Utilities",
    "Income",
    "Shopping",
];

export const formatINR = (value) => {
    const amount = Number(value);
    const safe = Number.isFinite(amount) ? Math.round(Math.abs(amount)) : 0;
    return `\u20B9${new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 0,
    }).format(safe)}`;
};

export const monthLabel = (date = new Date()) =>
    `${MONTH_NAMES[date.getMonth()]}, ${date.getFullYear()}`;

export const parseDate = (value) => {
    if (!value) return null;
    const text = String(value).trim();
    if (!text) return null;

    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(text);
    if (iso) {
        const date = new Date(
            Number(iso[1]),
            Number(iso[2]) - 1,
            Number(iso[3])
        );
        if (!Number.isNaN(date.getTime())) return date;
    }

    const parsed = Date.parse(text);
    if (!Number.isNaN(parsed)) return new Date(parsed);
    return null;
};

const parseMonthLabel = (label) => {
    if (!label) return null;
    const text = String(label).trim();
    if (!text) return null;
    const parsed = Date.parse(`1 ${text}`);
    if (!Number.isNaN(parsed)) return new Date(parsed);
    return null;
};

const getTransactionDate = (transaction) =>
    parseDate(transaction?.date) ?? parseMonthLabel(transaction?.month);

const emptyBucket = (label) => ({
    label,
    income: 0,
    expense: 0,
    count: 0,
    categories: new Map(),
    expenses: [],
});

const addToBucket = (bucket, transaction, isIncome, amount) => {
    bucket.count += 1;
    if (isIncome) {
        bucket.income += amount;
        return;
    }

    bucket.expense += amount;
    const category = transaction.category || "Uncategorised";
    bucket.categories.set(
        category,
        (bucket.categories.get(category) || 0) + amount
    );
    bucket.expenses.push({
        title: transaction.title || category,
        category,
        amount,
        date: transaction.date || "",
    });
};

const finalizeBucket = (bucket) => {
    const net = bucket.income - bucket.expense;
    const topCategories = [...bucket.categories.entries()]
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount);
    const topExpenses = [...bucket.expenses]
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

    return {
        label: bucket.label,
        income: bucket.income,
        expense: bucket.expense,
        net,
        count: bucket.count,
        savingsRate:
            bucket.income > 0
                ? Math.round((net / bucket.income) * 100)
                : 0,
        topCategories,
        topExpenses,
        largestExpense: topExpenses[0] || null,
    };
};

/**
 * Builds a compact, model-friendly snapshot of a user's finances.
 */
export function buildFinanceContext(transactions = [], now = new Date()) {
    const currentDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousDate = new Date(
        now.getFullYear(),
        now.getMonth() - 1,
        1
    );

    const current = emptyBucket(monthLabel(currentDate));
    const previous = emptyBucket(monthLabel(previousDate));
    const allTime = emptyBucket("All time");

    const trendMap = new Map();
    for (let offset = 5; offset >= 0; offset -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        trendMap.set(
            `${date.getFullYear()}-${date.getMonth()}`,
            emptyBucket(monthLabel(date))
        );
    }

    const recent = [];

    for (const transaction of transactions) {
        const rawAmount = Number(transaction?.amount);
        const amount = Number.isFinite(rawAmount) ? Math.abs(rawAmount) : 0;
        const isTransfer = transaction?.type === "transaction";
        const isIncome =
            !isTransfer &&
            (rawAmount > 0 ||
                (rawAmount === 0 && transaction?.type === "income"));

        const date = getTransactionDate(transaction);
        const year = date ? date.getFullYear() : null;
        const month = date ? date.getMonth() : null;

        if (!isTransfer) {
            addToBucket(allTime, transaction, isIncome, amount);

            if (year !== null) {
                const key = `${year}-${month}`;
                const trendBucket = trendMap.get(key);
                if (trendBucket)
                    addToBucket(trendBucket, transaction, isIncome, amount);

                if (
                    year === currentDate.getFullYear() &&
                    month === currentDate.getMonth()
                ) {
                    addToBucket(current, transaction, isIncome, amount);
                }

                if (
                    year === previousDate.getFullYear() &&
                    month === previousDate.getMonth()
                ) {
                    addToBucket(previous, transaction, isIncome, amount);
                }
            }
        }

        recent.push({
            title: transaction?.title || transaction?.category || "Transaction",
            subtitle: transaction?.subtitle || "",
            category: transaction?.category || "Uncategorised",
            account: transaction?.account || "",
            type: isTransfer
                ? "transaction"
                : isIncome
                  ? "income"
                  : "expense",
            amount: rawAmount,
            date: transaction?.date || "",
            time: date ? date.getTime() : 0,
        });
    }

    recent.sort((a, b) => b.time - a.time);

    const trend = [...trendMap.values()].map(finalizeBucket);
    const activeTrendMonths = trend.filter((row) => row.count > 0);
    const averageMonthlyExpense =
        activeTrendMonths.length > 0
            ? Math.round(
                  activeTrendMonths.reduce((sum, row) => sum + row.expense, 0) /
                      activeTrendMonths.length
              )
            : 0;

    return {
        monthLabel: current.label,
        previousMonthLabel: previous.label,
        current: finalizeBucket(current),
        previous: finalizeBucket(previous),
        allTime: finalizeBucket(allTime),
        trend,
        recent: recent.slice(0, 8),
        averageMonthlyExpense,
        transactionCount: transactions.length,
    };
}

/**
 * Resolves the amount a category has spent this month, using the
 * live transaction context first and the synced snapshot as a fallback.
 */
export function resolveBudgetSpent(budget, context) {
    const fromContext = context?.current?.topCategories?.find(
        (row) => row.category === budget.category
    );
    if (fromContext) return fromContext.amount;
    const snapshotValue = Number(budget.spent);
    return Number.isFinite(snapshotValue) ? snapshotValue : 0;
}

export function getBudgetRows(budgets = [], context) {
    if (!Array.isArray(budgets)) return [];
    return budgets
        .map((budget) => {
            const limit = Number(budget?.limit);
            if (!budget?.category || !Number.isFinite(limit) || limit <= 0) {
                return null;
            }
            const spent = resolveBudgetSpent(budget, context);
            return {
                category: String(budget.category),
                limit: Math.round(limit),
                spent,
                remaining: Math.round(limit - spent),
                percent: Math.round((spent / limit) * 100),
            };
        })
        .filter(Boolean);
}

export function getGoalRows(goals = []) {
    if (!Array.isArray(goals)) return [];
    return goals
        .map((goal) => {
            const target = Number(goal?.targetAmount);
            const saved = Number(goal?.savedAmount);
            if (!goal?.title || !Number.isFinite(target) || target <= 0) {
                return null;
            }
            const safeSaved = Number.isFinite(saved) ? Math.max(0, saved) : 0;
            return {
                title: String(goal.title),
                targetAmount: Math.round(target),
                savedAmount: Math.round(safeSaved),
                remaining: Math.round(Math.max(0, target - safeSaved)),
                percent: Math.min(100, Math.round((safeSaved / target) * 100)),
            };
        })
        .filter(Boolean);
}
