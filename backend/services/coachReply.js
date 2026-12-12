import {
    formatINR,
    getBudgetRows,
    getGoalRows,
} from "./financeContext.js";

const CATEGORY_KEYWORDS = [
    { category: "Food & Dining", regex: /food|dining|restaurant|lunch|dinner|breakfast|swiggy|zomato|cafe|coffee|meal/i },
    { category: "Groceries", regex: /grocer|supermarket|dmart|bigbasket|vegetable|milk|ration/i },
    { category: "Travel", regex: /travel|cab|uber|ola|petrol|fuel|train|flight|bus|trip/i },
    { category: "Shopping", regex: /shopping|amazon|flipkart|clothes|fashion|shoes/i },
    { category: "Bills & Utilities", regex: /bill|electric|water|internet|wifi|mobile|recharge|utility|rent/i },
    { category: "Health", regex: /health|doctor|medical|pharmacy|medicine|gym|hospital/i },
    { category: "Learning", regex: /learn|course|book|tuition|education|skill/i },
    { category: "Entertainment", regex: /entertain|movie|netflix|spotify|game|party|concert/i },
    { category: "Freelance", regex: /freelanc|client|project|consult/i },
    { category: "Income", regex: /salary|income|payroll/i },
];

const percent = (part, whole) =>
    whole > 0 ? Math.round((part / whole) * 100) : 0;

const topCategoryLines = (context, limit = 3) => {
    const rows = (context?.current?.topCategories || []).slice(0, limit);
    if (rows.length === 0) return ["No expenses recorded this month yet."];
    return rows.map(
        (row, index) =>
            `${index + 1}. ${row.category} \u2014 ${formatINR(row.amount)}`
    );
};

const mentionableCategory = (message) =>
    CATEGORY_KEYWORDS.find((item) => item.regex.test(message));

export function buildCoachSuggestions(context, budgets = [], goals = []) {
    const suggestions = ["Where did I spend the most this month?"];
    const over = getBudgetRows(budgets, context).find(
        (row) => row.spent > row.limit
    );

    if (over) {
        suggestions.push(`Why am I over budget on ${over.category}?`);
    } else {
        suggestions.push("Am I on track with my budgets?");
    }

    suggestions.push("How can I save more next month?");

    if (goals.length > 0) {
        suggestions.push(`How close am I to my ${goals[0].title} goal?`);
    } else {
        suggestions.push("What should I cut back on first?");
    }

    return suggestions.slice(0, 4);
}

function summaryReply(context) {
    const { current } = context;
    const savingsRate = current.savingsRate;

    return [
        `Here is your ${current.label} snapshot:`,
        "",
        `\u2022 Spent: ${formatINR(current.expense)}`,
        `\u2022 Income: ${formatINR(current.income)}`,
        `\u2022 Net saved: ${formatINR(current.net)} (${savingsRate}% savings rate)`,
        `\u2022 Transactions: ${current.count}`,
        "",
        "Top categories:",
        ...topCategoryLines(context),
        "",
        savingsRate >= 20
            ? "Nice work \u2014 you are keeping a healthy gap between income and spending."
            : current.income > 0
              ? "Aim to keep expenses under 80% of income to build a stronger buffer."
              : "Add your income transactions so I can calculate your savings rate.",
    ].join("\n");
}

function categoryReply(category, context) {
    const row = (context.current.topCategories || []).find(
        (item) => item.category === category
    );
    const amount = row?.amount || 0;
    const share = percent(amount, context.current.expense);

    if (amount === 0) {
        return `You have not recorded any ${category} spending this month. That is a good place to stay.`;
    }

    return [
        `You spent ${formatINR(amount)} on ${category} this month.`,
        `That is ${share}% of your ${formatINR(context.current.expense)} total spending.`,
        "",
        amount > context.averageMonthlyExpense * 0.3
            ? `It is one of your bigger buckets. Try setting a ${category} budget or capping it at ${formatINR(
                  Math.round(amount * 0.9)
              )} next month.`
            : "It looks manageable relative to your other spending.",
    ].join("\n");
}

function budgetReply(context, budgets) {
    const rows = getBudgetRows(budgets, context);

    if (rows.length === 0) {
        return [
            "You have not set any budgets yet.",
            "",
            "Open the Budgets page in Track My Money and add monthly limits for your top categories. Once you do, I can warn you before a category goes over.",
        ].join("\n");
    }

    const over = rows.filter((row) => row.spent > row.limit);
    const near = rows.filter(
        (row) => row.spent <= row.limit && row.percent >= 80
    );
    const totalLimit = rows.reduce((sum, row) => sum + row.limit, 0);
    const totalSpent = rows.reduce((sum, row) => sum + row.spent, 0);

    const lines = [
        `Budget check for ${context.current.label}:`,
        `\u2022 Budgeted: ${formatINR(totalLimit)}`,
        `\u2022 Spent: ${formatINR(totalSpent)}`,
        `\u2022 Remaining: ${formatINR(Math.max(0, totalLimit - totalSpent))}`,
        "",
    ];

    if (over.length > 0) {
        lines.push("Over budget:");
        for (const row of over) {
            lines.push(
                `\u2022 ${row.category}: ${formatINR(row.spent)} of ${formatINR(
                    row.limit
                )} (${formatINR(row.spent - row.limit)} over)`
            );
        }
        lines.push("");
    }

    if (near.length > 0) {
        lines.push("Close to the limit:");
        for (const row of near) {
            lines.push(
                `\u2022 ${row.category}: ${row.percent}% used, ${formatINR(
                    Math.max(0, row.remaining)
                )} left`
            );
        }
        lines.push("");
    }

    if (over.length === 0 && near.length === 0) {
        lines.push("Every category is comfortably within its limit. Keep it up.");
    } else if (over.length > 0) {
        lines.push(
            `Next step: pause non-essential ${over[0].category} spending for the rest of the month.`
        );
    } else {
        lines.push(
            `Next step: slow down on ${near[0].category} so you do not cross the limit.`
        );
    }

    return lines.join("\n").trim();
}

function goalReply(goals) {
    const rows = getGoalRows(goals);
    if (rows.length === 0) {
        return "You have not created any savings goals yet. Add one on the Goals page and I will track the progress for you.";
    }

    const lines = ["Your savings goals:"];
    for (const row of rows) {
        lines.push(
            `\u2022 ${row.title}: ${formatINR(row.savedAmount)} of ${formatINR(
                row.targetAmount
            )} (${row.percent}%) \u2014 ${formatINR(row.remaining)} to go`
        );
    }
    lines.push("");
    lines.push(
        "Tip: automate a small transfer on payday so progress happens without relying on willpower."
    );
    return lines.join("\n");
}

function comparisonReply(context) {
    const { current, previous } = context;
    const diff = current.expense - previous.expense;
    const direction = diff > 0 ? "more" : diff < 0 ? "less" : "the same";

    const lines = [
        `This month vs last month (${previous.label}):`,
        `\u2022 Spending: ${formatINR(current.expense)} vs ${formatINR(previous.expense)}`,
        `\u2022 You spent ${formatINR(Math.abs(diff))} ${direction} than last month.`,
    ];

    if (previous.income > 0 || current.income > 0) {
        lines.push(
            `\u2022 Income: ${formatINR(current.income)} vs ${formatINR(previous.income)}`
        );
    }

    if (diff > 0) {
        const top = current.topCategories[0];
        lines.push("");
        lines.push(
            top
                ? `The biggest category this month is ${top.category} at ${formatINR(top.amount)}. Start there if you want to reverse the trend.`
                : "Review your largest expenses to see what pushed spending up."
        );
    } else if (diff < 0) {
        lines.push("");
        lines.push("Good direction. Keep the same habits next month.");
    }

    return lines.join("\n");
}

function savingsReply(context, budgets, goals) {
    const top = context.current.topCategories[0];
    const budgetRows = getBudgetRows(budgets, context);
    const over = budgetRows.filter((row) => row.spent > row.limit);
    const goalRows = getGoalRows(goals);

    const tips = [];

    if (top) {
        const trim = Math.max(1, Math.round(top.amount * 0.1));
        tips.push(
            `Trim 10% from ${top.category} (${formatINR(
                top.amount
            )} this month) and you free up about ${formatINR(trim)}.`
        );
    }

    if (over.length > 0) {
        tips.push(
            `Pause spending on ${over
                .map((row) => row.category)
                .slice(0, 2)
                .join(" and ")} until the month resets.`
        );
    }

    if (context.current.savingsRate < 20) {
        tips.push(
            "Move savings out on payday, not at month end. A 20% auto-transfer is a strong first target."
        );
    } else {
        tips.push(
            `Your ${context.current.savingsRate}% savings rate is solid. Consider raising it by 2\u20133 percentage points next month.`
        );
    }

    if (goalRows.length > 0) {
        tips.push(
            `Put any surplus toward "${goalRows[0].title}" \u2014 it is ${goalRows[0].percent}% funded.`
        );
    } else {
        tips.push(
            "Create one goal for emergencies and one for something fun. Named goals make saving easier to stick with."
        );
    }

    return [
        `Ways to save more after ${context.current.label}:`,
        "",
        ...tips.map((tip, index) => `${index + 1}. ${tip}`),
        "",
        "Small, repeatable cuts beat one-off bursts.",
    ].join("\n");
}

function incomeReply(context) {
    const { current } = context;
    if (current.income <= 0) {
        return "I have not seen income transactions for this month yet. Add them on the Transactions page and I can show your savings rate and runway.";
    }

    return [
        `Income this month: ${formatINR(current.income)}.`,
        `Expenses: ${formatINR(current.expense)}.`,
        `Net saved: ${formatINR(current.net)} (${current.savingsRate}%).`,
        "",
        current.savingsRate >= 20
            ? "You are saving a healthy share of income."
            : "Try to protect at least 20% of income before discretionary spending.",
    ].join("\n");
}

function biggestReply(context) {
    const rows = context.current.topExpenses || [];
    if (rows.length === 0) {
        return "No expenses recorded this month yet.";
    }

    const lines = ["Largest expenses this month:"];
    rows.slice(0, 5).forEach((row, index) => {
        lines.push(
            `${index + 1}. ${row.title} \u2014 ${formatINR(row.amount)} (${row.category})`
        );
    });
    return lines.join("\n");
}

function recentReply(context) {
    if (context.recent.length === 0) {
        return "No transactions yet. Add one in the app or send me a message like *add 250 food lunch*.";
    }

    const lines = ["Your latest transactions:"];
    for (const row of context.recent.slice(0, 6)) {
        const sign =
            row.type === "transaction" ? "" : row.type === "income" ? "+" : "-";
        lines.push(
            `\u2022 ${row.date || "No date"} \u2014 ${row.title}: ${sign}${formatINR(
                row.amount
            )}`
        );
    }
    return lines.join("\n");
}

export function buildLocalCoachReply({
    message,
    context,
    budgets = [],
    goals = [],
    userName = "",
}) {
    const text = String(message || "").trim();
    const lower = text.toLowerCase();
    const greeting = userName ? `Hi ${userName.split(" ")[0]}! ` : "Hi! ";

    if (!text) {
        return "Ask me about your spending, budgets, goals, or how to save more.";
    }

    if (/^(hi|hello|hey|namaste|yo|start)\b/.test(lower)) {
        return [
            `${greeting}I am your Money Coach.`,
            "",
            `This month you have spent ${formatINR(
                context.current.expense
            )} and saved ${formatINR(context.current.net)}.`,
            "",
            "Ask me things like:",
            "\u2022 Where did I spend the most this month?",
            "\u2022 Am I on track with my budgets?",
            "\u2022 How can I save more next month?",
        ].join("\n");
    }

    if (/\b(help|what can you do|commands|capabilit)/.test(lower)) {
        return [
            "I can help you understand and improve your money habits:",
            "",
            "\u2022 Spending summaries by month",
            "\u2022 Top categories and biggest expenses",
            "\u2022 Budget and goal progress",
            "\u2022 Month-over-month comparisons",
            "\u2022 Personalised saving ideas",
            "",
            "You can also manage money from WhatsApp. Open the WhatsApp page to connect your number.",
        ].join("\n");
    }

    if (/\b(whatsapp|phone|message you|chat)\b/.test(lower)) {
        return [
            "Yes \u2014 you can use WhatsApp to check balances, see summaries, and record expenses.",
            "",
            "Open the WhatsApp page in the app, generate a link code, then send it to the Track My Money WhatsApp number. After that you can message things like:",
            "\u2022 summary",
            "\u2022 add 250 food lunch",
            "\u2022 budget",
            "\u2022 save",
        ].join("\n");
    }

    const matchedCategory = mentionableCategory(lower);
    if (
        matchedCategory &&
        /\b(spend|spent|spending|expense|expenses|how much|category)\b/.test(lower)
    ) {
        return categoryReply(matchedCategory.category, context);
    }

    if (/\b(budget|budgets|limit|limits|overspend|over budget)\b/.test(lower)) {
        return budgetReply(context, budgets);
    }

    if (/\b(goal|goals|target|targets|saving for)\b/.test(lower)) {
        return goalReply(goals);
    }

    if (/\b(save|saving|savings|tips?|advice|reduce|cut|improve|discipline)\b/.test(lower)) {
        return savingsReply(context, budgets, goals);
    }

    if (/\b(compare|comparison|last month|previous month|trend|better|worse)\b/.test(lower)) {
        return comparisonReply(context);
    }

    if (/\b(biggest|largest|most expensive|top expense|top expenses)\b/.test(lower)) {
        return biggestReply(context);
    }

    if (/\b(recent|latest|last transaction|last transactions|history)\b/.test(lower)) {
        return recentReply(context);
    }

    if (/\b(income|earn|earned|salary)\b/.test(lower)) {
        return incomeReply(context);
    }

    if (/\b(where|category|categories|most|top|breakdown|split)\b/.test(lower)) {
        return [
            `Here is where your money went in ${context.current.label}:`,
            "",
            ...topCategoryLines(context, 5),
            "",
            `Total spending: ${formatINR(context.current.expense)}.`,
            "",
            context.current.topCategories[0]
                ? `Start with ${context.current.topCategories[0].category} if you want the biggest impact.`
                : "Add a few transactions and I will break this down further.",
        ].join("\n");
    }

    if (/\b(spend|spent|spending|expense|summary|overview|balance|how am i|doing)\b/.test(lower)) {
        return summaryReply(context);
    }

    return [
        summaryReply(context),
        "",
        "I can also dig into budgets, goals, comparisons, or saving ideas. What would you like to explore?",
    ].join("\n");
}
