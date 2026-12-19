import type { Transaction, TransactionCategory } from "../../types/finance";
import {
    DEFAULT_BUDGETS_STORAGE_KEY,
    formatSpacedINR,
    getBudgetProgress,
    loadBudgets,
    type Budget,
} from "../budgets/budgetsUtils";
import {
    DEFAULT_BILLS_STORAGE_KEY,
    deriveBillsFromTransactions,
    formatFrequency,
    getBillStatus,
    getFrequencyDays,
    loadManualBills,
    type BillItem,
} from "../bills/billsUtils";
import { DEFAULT_GOALS_STORAGE_KEY, loadGoals } from "../goals/goalsUtils";
import { parseDateToLocalDate } from "../transactions/transactionUtils";

export { formatSpacedINR };

export type InsightTone = "danger" | "warning" | "success" | "info";

export interface CoachInsight {
    id: string;
    title: string;
    detail: string;
    tone: InsightTone;
    action?: string;
}

export interface SpendingPattern {
    category: TransactionCategory;
    amount: number;
    percent: number;
    changePercent: number | null;
}

export interface CoachSummary {
    monthlyIncome: number;
    monthlyExpense: number;
    monthlySaving: number;
    savingsRate: number;
    averageDailySpend: number;
    projectedMonthEndSpend: number;
    insightCount: number;
}

export interface CoachData {
    summary: CoachSummary;
    patterns: SpendingPattern[];
    insights: CoachInsight[];
    unnecessaryExpenses: CoachInsight[];
    budgetPerformance: CoachInsight[];
    upcomingExpenses: BillItem[];
    savingsPlan: SavingsPlan | null;
    hasData: boolean;
}

export interface SavingsPlanInput {
    targetName: string;
    targetAmount: number;
    months: number;
}

export interface SavingsPlan {
    targetName: string;
    targetAmount: number;
    months: number;
    monthlySaving: number;
    dailySaving: number;
    recommendedCategory: string;
    recommendedCut: number;
    feasible: boolean;
    steps: string[];
}

const OPTIONAL_CATEGORIES: TransactionCategory[] = [
    "Entertainment",
    "Shopping",
    "Food & Dining",
    "Travel",
];

const getMonthKey = (date: Date): string =>
    `${date.getFullYear()}-${date.getMonth()}`;

const getSpendingByCategory = (
    transactions: Transaction[],
    monthOffset: number
): Map<TransactionCategory, number> => {
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const key = getMonthKey(target);
    const totals = new Map<TransactionCategory, number>();

    for (const tx of transactions) {
        if (tx.type === "transaction" || tx.amount >= 0) continue;
        const date = parseDateToLocalDate(tx.date);
        if (!date || getMonthKey(date) !== key) continue;
        totals.set(tx.category, (totals.get(tx.category) ?? 0) + Math.abs(tx.amount));
    }

    return totals;
};

const getMonthlyIncome = (transactions: Transaction[]): number => {
    const now = new Date();
    const key = getMonthKey(now);
    return transactions.reduce((sum, tx) => {
        if (tx.type === "transaction" || tx.amount <= 0) return sum;
        const date = parseDateToLocalDate(tx.date);
        if (!date || getMonthKey(date) !== key) return sum;
        return sum + tx.amount;
    }, 0);
};

const sumMap = (map: Map<TransactionCategory, number>): number =>
    Array.from(map.values()).reduce((sum, amount) => sum + amount, 0);

const buildPatterns = (
    current: Map<TransactionCategory, number>,
    previous: Map<TransactionCategory, number>,
    total: number
): SpendingPattern[] =>
    Array.from(current.entries())
        .map(([category, amount]) => {
            const prev = previous.get(category) ?? 0;
            const changePercent =
                prev > 0 ? Math.round(((amount - prev) / prev) * 100) : null;
            return {
                category,
                amount,
                percent: total > 0 ? Math.round((amount / total) * 100) : 0,
                changePercent,
            };
        })
        .sort((a, b) => b.amount - a.amount);

const buildUnnecessaryExpenses = (
    transactions: Transaction[]
): CoachInsight[] => {
    const now = new Date();
    const key = getMonthKey(now);
    const totals = new Map<string, { amount: number; count: number }>();

    for (const tx of transactions) {
        if (tx.type === "transaction" || tx.amount >= 0) continue;
        if (!OPTIONAL_CATEGORIES.includes(tx.category)) continue;
        const date = parseDateToLocalDate(tx.date);
        if (!date || getMonthKey(date) !== key) continue;
        const value = totals.get(tx.category) ?? { amount: 0, count: 0 };
        value.amount += Math.abs(tx.amount);
        value.count += 1;
        totals.set(tx.category, value);
    }

    return Array.from(totals.entries())
        .map(([category, value]) => {
            const average = value.amount / Math.max(1, value.count);
            const suggestedCut = Math.round(value.amount * 0.2);
            return {
                id: `unnecessary-${category}`,
                title: `${category} spending can be trimmed`,
                detail: `${value.count} transactions averaging ${formatSpacedINR(average)} each. Cutting roughly 20% would free up ${formatSpacedINR(suggestedCut)} this month.`,
                tone: "warning" as InsightTone,
                action: `Try a ${formatSpacedINR(suggestedCut)} monthly cap for this category.`,
            };
        })
        .sort((a, b) => b.title.localeCompare(a.title));
};

const buildBudgetPerformance = (
    budgets: Budget[],
    spending: Map<TransactionCategory, number>
): CoachInsight[] =>
    budgets
        .map((budget): CoachInsight | null => {
            const spent = spending.get(budget.category) ?? 0;
            const progress = getBudgetProgress(budget, spent);
            if (progress.status === "safe") return null;
            const over = progress.status === "over";
            return {
                id: `budget-${budget.id}`,
                title: `${budget.category} is ${over ? "over budget" : "near its limit"}`,
                detail: `${formatSpacedINR(progress.spent)} of ${formatSpacedINR(budget.limit)} used (${progress.percent}%).`,
                tone: (over ? "danger" : "warning") as InsightTone,
                action: over
                    ? `Pause optional ${budget.category} spends and reset next month's limit.`
                    : `Keep remaining ${formatSpacedINR(Math.max(0, progress.remaining))} for essentials only.`,
            };
        })
        .filter((item): item is CoachInsight => item !== null)
        .sort((a, b) => a.title.localeCompare(b.title));

const buildUpcomingExpenses = (transactions: Transaction[]): BillItem[] => {
    const manual = loadManualBills(DEFAULT_BILLS_STORAGE_KEY);
    const detected = deriveBillsFromTransactions(transactions);
    const merged = new Map<string, BillItem>();

    for (const bill of [...manual, ...detected]) {
        const status = getBillStatus(bill);
        if (status !== "overdue" && status !== "due-soon") continue;
        const key = `${bill.title.toLowerCase()}-${bill.nextDue}`;
        if (!merged.has(key)) merged.set(key, bill);
    }

    return Array.from(merged.values())
        .sort((a, b) => a.nextDue.localeCompare(b.nextDue))
        .slice(0, 6);
};

const buildSavingsPlan = (
    monthlyIncome: number,
    monthlyExpense: number,
    recommendedCut: number
): SavingsPlan | null => {
    const goals = loadGoals(DEFAULT_GOALS_STORAGE_KEY);
    const active = goals
        .filter((goal) => goal.savedAmount < goal.targetAmount)
        .sort(
            (a, b) =>
                b.targetAmount - b.savedAmount - (a.targetAmount - a.savedAmount)
        )[0];
    if (!active) return null;

    const remaining = Math.max(0, active.targetAmount - active.savedAmount);
    const months = Math.max(1, Math.min(24, Math.ceil(remaining / 5000)));
    const monthlySaving = Math.ceil(remaining / months);
    const freeCash = Math.max(0, monthlyIncome - monthlyExpense) + recommendedCut;
    const feasible = monthlySaving <= freeCash;

    return {
        targetName: active.title,
        targetAmount: active.targetAmount,
        months,
        monthlySaving,
        dailySaving: Math.ceil(monthlySaving / 30),
        recommendedCategory: "Entertainment",
        recommendedCut,
        feasible,
        steps: [
            `Set aside ${formatSpacedINR(monthlySaving)} on salary day for ${active.title}.`,
            `Trim optional spending by ${formatSpacedINR(recommendedCut)} each month.`,
            `Review progress after ${months} month${months === 1 ? "" : "s"} and increase the contribution if income rises.`,
        ],
    };
};

export const buildAiCoachData = (
    transactions: Transaction[]
): CoachData => {
    const currentSpending = getSpendingByCategory(transactions, 0);
    const previousSpending = getSpendingByCategory(transactions, -1);
    const monthlyExpense = sumMap(currentSpending);
    const monthlyIncome = getMonthlyIncome(transactions);
    const monthlySaving = monthlyIncome - monthlyExpense;
    const savingsRate =
        monthlyIncome > 0 ? Math.round((monthlySaving / monthlyIncome) * 100) : 0;

    const now = new Date();
    const dayOfMonth = now.getDate();
    const daysInMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
    ).getDate();
    const averageDailySpend = monthlyExpense / Math.max(1, dayOfMonth);
    const projectedMonthEndSpend = Math.round(averageDailySpend * daysInMonth);

    const patterns = buildPatterns(
        currentSpending,
        previousSpending,
        monthlyExpense
    );
    const unnecessaryExpenses = buildUnnecessaryExpenses(transactions);
    const budgets = loadBudgets(DEFAULT_BUDGETS_STORAGE_KEY);
    const budgetPerformance = buildBudgetPerformance(budgets, currentSpending);
    const upcomingExpenses = buildUpcomingExpenses(transactions);

    const recommendedCut = unnecessaryExpenses.reduce((sum, insight) => {
        const match = insight.detail.match(/free up (₹ [^\n.]+)/);
        if (!match) return sum;
        const value = Number(match[1].replace(/[^\d]/g, ""));
        return sum + (Number.isFinite(value) ? value : 0);
    }, 0);

    const savingsPlan = buildSavingsPlan(
        monthlyIncome,
        monthlyExpense,
        recommendedCut
    );

    const insights: CoachInsight[] = [];

    if (monthlyIncome > 0 && savingsRate < 20) {
        insights.push({
            id: "low-savings-rate",
            title: savingsRate < 0 ? "Spending is above income" : "Savings rate is below target",
            detail:
                savingsRate < 0
                    ? `You are spending ${formatSpacedINR(Math.abs(monthlySaving))} more than you earned this month.`
                    : `You are saving ${savingsRate}% of income. A 20% target is a stronger safety buffer.`,
            tone: savingsRate < 0 ? "danger" : "warning",
            action: `Aim to save ${formatSpacedINR(Math.round(monthlyIncome * 0.2))} per month.`,
        });
    }

    if (projectedMonthEndSpend > monthlyIncome && monthlyIncome > 0) {
        insights.push({
            id: "month-end-projection",
            title: "Month-end spending may exceed income",
            detail: `At ${formatSpacedINR(Math.round(averageDailySpend))} per day, this month could end near ${formatSpacedINR(projectedMonthEndSpend)}.`,
            tone: "danger",
            action: "Reduce discretionary spends for the remaining days.",
        });
    }

    const fastestGrowing = patterns
        .filter((item) => item.changePercent !== null && item.changePercent > 20)
        .sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0))[0];
    if (fastestGrowing) {
        insights.push({
            id: "spending-pattern",
            title: `${fastestGrowing.category} spending is rising`,
            detail: `This category is ${fastestGrowing.changePercent}% higher than last month and now makes up ${fastestGrowing.percent}% of your spending.`,
            tone: "warning",
            action: "Compare recent transactions here before making another purchase.",
        });
    }

    insights.push(...budgetPerformance.slice(0, 3));
    insights.push(...unnecessaryExpenses.slice(0, 2));

    if (upcomingExpenses.length > 0) {
        const totalDue = upcomingExpenses.reduce(
            (sum, bill) => sum + bill.amount,
            0
        );
        const first = upcomingExpenses[0];
        insights.push({
            id: "upcoming-expenses",
            title: `${upcomingExpenses.length} bill${upcomingExpenses.length === 1 ? "" : "s"} need attention`,
            detail: `${first.title} is the next payment. About ${formatSpacedINR(totalDue)} is due soon or overdue.`,
            tone: "warning",
            action: "Keep this amount reserved so other goals stay on track.",
        });
    }

    if (insights.length === 0) {
        insights.push({
            id: "healthy-overview",
            title: "Your spending looks steady",
            detail: "No major budget or spending warnings were found in your current data.",
            tone: "success",
            action: "Keep tracking consistently to improve the coach's recommendations.",
        });
    }

    return {
        summary: {
            monthlyIncome,
            monthlyExpense,
            monthlySaving,
            savingsRate,
            averageDailySpend: Math.round(averageDailySpend),
            projectedMonthEndSpend,
            insightCount: insights.length,
        },
        patterns,
        insights,
        unnecessaryExpenses,
        budgetPerformance,
        upcomingExpenses,
        savingsPlan,
        hasData:
            transactions.length > 0 ||
            currentSpending.size > 0 ||
            budgets.length > 0,
    };
};

export const getNextDueLabel = (bill: BillItem): string => {
    const status = getBillStatus(bill);
    const due = parseDateToLocalDate(bill.nextDue);
    const formatted = due
        ? new Intl.DateTimeFormat("en-IN", {
              day: "2-digit",
              month: "short",
          }).format(due)
        : bill.nextDue;
    const prefix =
        status === "overdue"
            ? "Overdue"
            : status === "due-soon"
              ? "Due soon"
              : "Upcoming";
    return `${prefix} · ${formatted}`;
};

export const describeBillCadence = (bill: BillItem): string =>
    `${formatFrequency(bill.frequency)} · every ${getFrequencyDays(bill.frequency)} days`;

export const QUICK_QUESTIONS = [
    "Where is my money going?",
    "How can I save more?",
    "Which expenses can I cut?",
    "How are my budgets doing?",
    "What bills are coming up?",
    "Build me a savings plan",
] as const;

/** Answers a coach question from the locally-computed analysis data. */
export const getCoachAnswer = (
    question: string,
    data: ReturnType<typeof buildAiCoachData>
): string => {
    const q = question.toLowerCase();
    const money = formatSpacedINR;

    if (q.includes("where") || q.includes("spending") || q.includes("pattern")) {
        const top = data.patterns.slice(0, 3);
        if (top.length === 0) {
            return "Add a few expenses and I'll map your top spending categories.";
        }
        return `This month you spent ${money(data.summary.monthlyExpense)}. Your biggest categories are ${top
            .map((item) => `${item.category} (${money(item.amount)}, ${item.percent}%)`)
            .join(", ")}. The largest one is the best place to start if you want a quick win.`;
    }

    if (q.includes("save more") || q.includes("saving") || q.includes("plan")) {
        if (data.savingsPlan) {
            const plan = data.savingsPlan;
            return `For ${plan.targetName}, set aside ${money(plan.monthlySaving)} per month (about ${money(plan.dailySaving)} per day) for ${plan.months} months. Cut around ${money(plan.recommendedCut)} from optional spending to make it easier. ${plan.feasible ? "Your current cash flow can support this." : "This may be tight - consider extending the timeline."}`;
        }
        return `You're saving ${data.summary.savingsRate}% of income. Try moving 20% of income into savings as soon as it arrives, before discretionary spending starts.`;
    }

    if (q.includes("cut") || q.includes("unnecessary") || q.includes("reduce")) {
        if (data.unnecessaryExpenses.length === 0) {
            return "I don't see obvious optional overspending yet. Food, shopping, travel and entertainment are the categories I watch first.";
        }
        return data.unnecessaryExpenses
            .map((item) => `${item.title} ${item.detail}`)
            .join(" ");
    }

    if (q.includes("budget")) {
        if (data.budgetPerformance.length === 0) {
            return "All tracked budgets are in a healthy range right now. Keep it up.";
        }
        return data.budgetPerformance
            .map((item) => `${item.title} ${item.detail}`)
            .join(" ");
    }

    if (q.includes("bill") || q.includes("upcoming") || q.includes("due")) {
        if (data.upcomingExpenses.length === 0) {
            return "No bills are due soon or overdue right now.";
        }
        return data.upcomingExpenses
            .map(
                (bill) =>
                    `${bill.title}: ${money(bill.amount)} (${getNextDueLabel(bill)}, ${describeBillCadence(bill)})`
            )
            .join(" ");
    }

    return `Here's the short version: you have ${data.summary.insightCount} coach insight${data.summary.insightCount === 1 ? "" : "s"}, ${money(data.summary.monthlySaving)} left after this month's spending, and your projected month-end spend is ${money(data.summary.projectedMonthEndSpend)}. Ask me about spending, savings, budgets, bills, or cuts.`;
};
