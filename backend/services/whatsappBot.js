import { Transaction } from "../models/Transaction.js";
import {
    buildFinanceContext,
    formatINR,
    getBudgetRows,
    getGoalRows,
    monthLabel,
} from "./financeContext.js";

const HELP_TEXT = [
    "*Track My Money* \u{1F44B}",
    "",
    "I can help you manage money without opening the app:",
    "",
    "\u2022 *summary* \u2014 this month's income, spending and net",
    "\u2022 *spend* \u2014 where your money went",
    "\u2022 *add 250 food lunch* \u2014 record an expense",
    "\u2022 *add income 5000 freelance* \u2014 record income",
    "\u2022 *budget* \u2014 check monthly limits",
    "\u2022 *goals* \u2014 savings goal progress",
    "\u2022 *recent* \u2014 latest transactions",
    "\u2022 *compare* \u2014 this month vs last month",
    "\u2022 *save* \u2014 a practical saving tip",
    "",
    "Try: *add 180 groceries milk*",
].join("\n");

const CATEGORY_PATTERNS = [
    {
        category: "Food & Dining",
        regex: /\b(?:food|dining|restaurant|lunch|dinner|breakfast|swiggy|zomato|cafe|coffee|meal|snack)\b/i,
    },
    {
        category: "Groceries",
        regex: /\b(?:grocer|groceries|supermarket|dmart|bigbasket|vegetable|milk|ration)\b/i,
    },
    {
        category: "Travel",
        regex: /\b(?:travel|cab|uber|ola|petrol|fuel|train|flight|bus|trip|metro)\b/i,
    },
    {
        category: "Shopping",
        regex: /\b(?:shopping|amazon|flipkart|clothes|fashion|shoes|gadget)\b/i,
    },
    {
        category: "Bills & Utilities",
        regex: /\b(?:bill|electric|electricity|water|internet|wifi|mobile|recharge|utility|rent|gas)\b/i,
    },
    {
        category: "Health",
        regex: /\b(?:health|doctor|medical|pharmacy|medicine|gym|hospital)\b/i,
    },
    {
        category: "Learning",
        regex: /\b(?:learn|course|book|tuition|education|skill|class)\b/i,
    },
    {
        category: "Entertainment",
        regex: /\b(?:entertain|movie|netflix|spotify|game|party|concert)\b/i,
    },
    {
        category: "Freelance",
        regex: /\b(?:freelanc|client|project|consult)\b/i,
    },
    {
        category: "Income",
        regex: /\b(?:salary|income|payroll|bonus|interest)\b/i,
    },
];

const INCOME_WORDS =
    /\b(?:salary|income|payroll|freelanc|client|refund|received|credited|bonus|interest|earned)\b/i;

const pad2 = (value) => String(value).padStart(2, "0");

const toDateInput = (date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const toTimeInput = (date) =>
    `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(
        date.getSeconds()
    )}`;

const capitalize = (value) =>
    value ? value.charAt(0).toUpperCase() + value.slice(1) : value;

const detectCategory = (detail) => {
    for (const pattern of CATEGORY_PATTERNS) {
        const match = detail.match(pattern.regex);
        if (match) {
            return {
                category: pattern.category,
                title: detail
                    .replace(match[0], " ")
                    .replace(/\s+/g, " ")
                    .trim(),
            };
        }
    }
    return { category: null, title: detail.trim() };
};

function parseAddCommand(raw) {
    const text = String(raw || "").trim();
    if (!text) return null;

    const withPrefix =
        /^(add|record|log|spent|paid|bought|received|earned)\b\s*(?:(expense|income)\s+)?(?:₹|rs\.?|inr)?\s*([\d][\d,]*(?:\.\d{1,2})?)\s*(.*)$/i.exec(
            text
        );

    let prefix = "";
    let explicitType = "";
    let amountToken = "";
    let detail = "";

    if (withPrefix) {
        prefix = withPrefix[1].toLowerCase();
        explicitType = (withPrefix[2] || "").toLowerCase();
        amountToken = withPrefix[3];
        detail = withPrefix[4] || "";
    } else {
        const bare =
            /^(?:₹|rs\.?|inr)?\s*([\d][\d,]*(?:\.\d{1,2})?)\s+(.+)$/i.exec(
                text
            );
        if (!bare) return null;
        amountToken = bare[1];
        detail = bare[2];
    }

    const amount = Number(amountToken.replace(/,/g, ""));
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const [detailPart, accountPart] = detail.split("|");
    const cleanedDetail = (detailPart || "").trim();
    const matched = detectCategory(cleanedDetail);

    const incomeFromPrefix = prefix === "received" || prefix === "earned";
    const isIncome =
        explicitType === "income" ||
        incomeFromPrefix ||
        INCOME_WORDS.test(cleanedDetail);

    let category = matched.category;
    if (!category) {
        if (isIncome) {
            category = /\b(?:freelanc|client|project|consult)\b/i.test(
                cleanedDetail
            )
                ? "Freelance"
                : "Income";
        } else {
            category = "Shopping";
        }
    }

    const title = capitalize(
        matched.title || (isIncome ? category : cleanedDetail) || category
    );

    return {
        amount,
        isIncome,
        category,
        title: title || category,
        account: (accountPart || "").trim(),
        detail: cleanedDetail,
    };
}

async function resolveDefaultAccount(user) {
    const latest = await Transaction.findOne({ userId: user._id })
        .sort({ createdAt: -1, _id: -1 })
        .select("account")
        .lean();
    return latest?.account || "WhatsApp";
}

async function createFromCommand(user, command) {
    const account = command.account || (await resolveDefaultAccount(user));
    const now = new Date();

    const created = await Transaction.create({
        userId: user._id,
        date: toDateInput(now),
        time: toTimeInput(now),
        month: monthLabel(now),
        title: command.title,
        subtitle: "Added via WhatsApp",
        category: command.category,
        account,
        amount: command.isIncome
            ? Math.abs(command.amount)
            : -Math.abs(command.amount),
        type: command.isIncome ? "income" : "expense",
        paymentMode: "WhatsApp",
    });

    const typeLabel = command.isIncome ? "Income" : "Expense";
    const sign = command.isIncome ? "+" : "-";

    const reply = [
        `\u2705 *${typeLabel} recorded*`,
        "",
        `${sign}${formatINR(command.amount)} \u00B7 ${command.category}`,
        command.title,
        `Account: ${account}`,
        "",
        "_Added via WhatsApp. Open the app to see it on your dashboard._",
    ].join("\n");

    return {
        reply,
        action: {
            type: "transaction-created",
            transaction: {
                id: created._id.toString(),
                title: created.title,
                amount: created.amount,
                category: created.category,
                type: created.type,
                date: created.date,
            },
        },
    };
}

const summaryReply = (context) =>
    [
        `*Summary \u2014 ${context.current.label}*`,
        "",
        `\u2022 Spent: ${formatINR(context.current.expense)}`,
        `\u2022 Income: ${formatINR(context.current.income)}`,
        `\u2022 Net: ${formatINR(context.current.net)} (${context.current.savingsRate}%)`,
        `\u2022 Transactions: ${context.current.count}`,
        "",
        "*Top categories*",
        ...(context.current.topCategories.length > 0
            ? context.current.topCategories
                  .slice(0, 3)
                  .map(
                      (row, index) =>
                          `${index + 1}. ${row.category} \u2014 ${formatINR(
                              row.amount
                          )}`
                  )
            : ["No expenses this month."]),
    ].join("\n");

const spendReply = (context) => {
    if (context.current.topCategories.length === 0) {
        return `No spending recorded for ${context.current.label} yet.`;
    }

    return [
        `*Where your money went \u2014 ${context.current.label}*`,
        "",
        ...context.current.topCategories
            .slice(0, 5)
            .map(
                (row, index) =>
                    `${index + 1}. ${row.category} \u2014 ${formatINR(
                        row.amount
                    )}`
            ),
        "",
        `Total: ${formatINR(context.current.expense)}`,
    ].join("\n");
};

const budgetReply = (context, budgets) => {
    const rows = getBudgetRows(budgets, context);
    if (rows.length === 0) {
        return "No budgets synced yet. Open the *Budgets* page in the app, add monthly limits, then message *budget* again.";
    }

    const over = rows.filter((row) => row.spent > row.limit);
    const near = rows.filter(
        (row) => row.spent <= row.limit && row.percent >= 80
    );
    const totalLimit = rows.reduce((sum, row) => sum + row.limit, 0);
    const totalSpent = rows.reduce((sum, row) => sum + row.spent, 0);

    const lines = [
        `*Budget check \u2014 ${context.current.label}*`,
        "",
        `Budgeted: ${formatINR(totalLimit)}`,
        `Spent: ${formatINR(totalSpent)}`,
        `Remaining: ${formatINR(Math.max(0, totalLimit - totalSpent))}`,
    ];

    if (over.length > 0) {
        lines.push("", "*Over limit*");
        for (const row of over) {
            lines.push(
                `\u2022 ${row.category}: ${formatINR(row.spent)} / ${formatINR(
                    row.limit
                )} (${formatINR(row.spent - row.limit)} over)`
            );
        }
    }

    if (near.length > 0) {
        lines.push("", "*Close to limit*");
        for (const row of near) {
            lines.push(
                `\u2022 ${row.category}: ${row.percent}% used \u2014 ${formatINR(
                    Math.max(0, row.remaining)
                )} left`
            );
        }
    }

    if (over.length === 0 && near.length === 0) {
        lines.push("", "All categories are within their limits. \u2705");
    }

    return lines.join("\n");
};

const goalsReply = (goals) => {
    const rows = getGoalRows(goals);
    if (rows.length === 0) {
        return "No goals synced yet. Open the *Goals* page in the app to create one, then message *goals*.";
    }

    return [
        "*Savings goals*",
        "",
        ...rows.map(
            (row) =>
                `\u2022 ${row.title}: ${formatINR(row.savedAmount)} / ${formatINR(
                    row.targetAmount
                )} (${row.percent}%) \u2014 ${formatINR(
                    row.remaining
                )} to go`
        ),
    ].join("\n");
};

const recentReply = (context) => {
    if (context.recent.length === 0) {
        return "No transactions yet. Try *add 250 food lunch*.";
    }

    return [
        "*Latest transactions*",
        "",
        ...context.recent.slice(0, 6).map((row) => {
            const sign =
                row.type === "transaction"
                    ? ""
                    : row.type === "income"
                      ? "+"
                      : "-";
            return `\u2022 ${row.date || "No date"} \u2014 ${row.title}: ${sign}${formatINR(
                row.amount
            )}`;
        }),
    ].join("\n");
};

const compareReply = (context) => {
    const diff = context.current.expense - context.previous.expense;
    const direction = diff > 0 ? "more" : diff < 0 ? "less" : "the same";

    return [
        "*This month vs last month*",
        "",
        `\u2022 This month: ${formatINR(context.current.expense)}`,
        `\u2022 Last month: ${formatINR(context.previous.expense)}`,
        `\u2022 You spent ${formatINR(Math.abs(diff))} ${direction}.`,
        "",
        diff > 0
            ? "Check *spend* to see which category grew."
            : "Nice \u2014 keep the same habits going.",
    ].join("\n");
};

const biggestReply = (context) => {
    if (context.current.topExpenses.length === 0) {
        return `No expenses recorded for ${context.current.label} yet.`;
    }

    return [
        "*Largest expenses this month*",
        "",
        ...context.current.topExpenses.slice(0, 5).map(
            (row, index) =>
                `${index + 1}. ${row.title} \u2014 ${formatINR(row.amount)} (${
                    row.category
                })`
        ),
    ].join("\n");
};

const saveReply = (context) => {
    const top = context.current.topCategories[0];
    const lines = ["*Ways to save more*", ""];

    if (top) {
        lines.push(
            `1. Trim 10% from ${top.category}: about ${formatINR(
                Math.round(top.amount * 0.1)
            )} back this month.`
        );
    } else {
        lines.push("1. Track every expense for a week to find leaks.");
    }

    if (context.current.savingsRate < 20) {
        lines.push(
            "2. Move 20% of income to savings on payday, before spending."
        );
    } else {
        lines.push(
            `2. Your savings rate is ${context.current.savingsRate}%. Try adding 2\u20133 points next month.`
        );
    }

    lines.push(
        "3. Cancel or pause one subscription you did not use in the last 30 days."
    );

    return lines.join("\n");
};

const balanceReply = (context) =>
    [
        "*All-time balance*",
        "",
        `Income: ${formatINR(context.allTime.income)}`,
        `Expenses: ${formatINR(context.allTime.expense)}`,
        `Net: ${formatINR(context.allTime.net)}`,
        "",
        `Across ${context.transactionCount} transactions.`,
    ].join("\n");

export async function processBotMessage({ user, text }) {
    const raw = String(text || "").trim();
    const lower = raw.toLowerCase();

    if (!raw) return { reply: HELP_TEXT };

    if (/^(help|menu|commands|command|\?)\b/.test(lower)) {
        return { reply: HELP_TEXT };
    }

    if (/^(hi|hello|hey|namaste|start)\b/.test(lower)) {
        const transactions = await Transaction.find({ userId: user._id })
            .sort({ createdAt: -1, _id: -1 })
            .limit(500)
            .lean();
        const context = buildFinanceContext(transactions);
        return {
            reply: [
                `Hello ${user.name ? user.name.split(" ")[0] : ""}! \u{1F44B}`,
                "",
                `This month you have spent ${formatINR(
                    context.current.expense
                )} and saved ${formatINR(context.current.net)}.`,
                "",
                "Reply *help* to see everything I can do.",
            ].join("\n"),
        };
    }

    if (/^(link|unlink|stop)\b/.test(lower)) {
        return {
            reply:
                "To link a number, open *Track My Money \u2192 WhatsApp* in the app and generate a link code. To unlink, use the same page.",
        };
    }

    if (/^(delete|remove|undo|cancel)\b/.test(lower)) {
        return {
            reply:
                "For safety, deleting transactions is only available in the app. Open Transactions and use the delete action there.",
        };
    }

    const addCommand = parseAddCommand(raw);
    if (addCommand) {
        return createFromCommand(user, addCommand);
    }

    const transactions = await Transaction.find({ userId: user._id })
        .sort({ createdAt: -1, _id: -1 })
        .limit(500)
        .lean();
    const context = buildFinanceContext(transactions);
    const snapshot = user.financeSnapshot || {};
    const budgets = snapshot.budgets || [];
    const goals = snapshot.goals || [];

    if (/\b(budget|budgets|limit|limits|overspend)\b/.test(lower)) {
        return { reply: budgetReply(context, budgets) };
    }

    if (/\b(goal|goals|target|targets)\b/.test(lower)) {
        return { reply: goalsReply(goals) };
    }

    if (/\b(save|saving|savings|tip|tips|advice|reduce|cut)\b/.test(lower)) {
        return { reply: saveReply(context) };
    }

    if (/\b(compare|comparison|last month|previous month|trend)\b/.test(lower)) {
        return { reply: compareReply(context) };
    }

    if (/\b(biggest|largest|most expensive|top expense)\b/.test(lower)) {
        return { reply: biggestReply(context) };
    }

    if (/\b(recent|latest|last transaction|history)\b/.test(lower)) {
        return { reply: recentReply(context) };
    }

    if (/\b(balance)\b/.test(lower)) {
        return { reply: balanceReply(context) };
    }

    if (/\b(spend|spent|spending|expense|expenses|where|category|categories|breakdown)\b/.test(lower)) {
        return { reply: spendReply(context) };
    }

    if (/\b(summary|overview|income|earn|salary|how am i|doing)\b/.test(lower)) {
        return { reply: summaryReply(context) };
    }

    return {
        reply: `I did not catch that. \u{1F914}\n\nReply *help* to see what I can do, or record an expense with *add 250 food lunch*.`,
    };
}
