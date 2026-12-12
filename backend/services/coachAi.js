import { buildLocalCoachReply } from "./coachReply.js";
import { formatINR, getBudgetRows, getGoalRows } from "./financeContext.js";

const API_KEY =
    process.env.COACH_AI_API_KEY || process.env.OPENAI_API_KEY || "";
const BASE_URL = (
    process.env.COACH_AI_BASE_URL || "https://api.openai.com/v1"
).replace(/\/+$/, "");
const MODEL = process.env.COACH_AI_MODEL || "gpt-4o-mini";

const MAX_HISTORY = 10;
const MAX_HISTORY_CHARS = 1500;

const sanitizeHistory = (history) => {
    if (!Array.isArray(history)) return [];
    return history
        .filter(
            (item) =>
                item &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.content === "string" &&
                item.content.trim()
        )
        .slice(-MAX_HISTORY)
        .map((item) => ({
            role: item.role,
            content: item.content.trim().slice(0, MAX_HISTORY_CHARS),
        }));
};

const buildSystemPrompt = ({ context, budgets, goals, userName }) => {
    const budgetRows = getBudgetRows(budgets, context);
    const goalRows = getGoalRows(goals);

    const snapshot = {
        asOf: context.monthLabel,
        currentMonth: {
            income: context.current.income,
            expenses: context.current.expense,
            net: context.current.net,
            savingsRatePercent: context.current.savingsRate,
            transactionCount: context.current.count,
            topCategories: context.current.topCategories.slice(0, 5),
            largestExpense: context.current.largestExpense,
        },
        previousMonth: {
            label: context.previousMonthLabel,
            income: context.previous.income,
            expenses: context.previous.expense,
            net: context.previous.net,
        },
        sixMonthTrend: context.trend.map((row) => ({
            month: row.label,
            income: row.income,
            expenses: row.expense,
        })),
        allTime: {
            income: context.allTime.income,
            expenses: context.allTime.expense,
            net: context.allTime.net,
        },
        budgets: budgetRows,
        goals: goalRows,
        recentTransactions: context.recent.slice(0, 5),
    };

    return [
        "You are the Money Coach inside Track My Money, a personal finance app used in India.",
        "Your job: help the user understand their spending, save more, and make better financial decisions.",
        userName ? `The user's name is ${userName}.` : "",
        "Use Indian Rupees (INR, \u20B9) and the data below. Never invent transactions, balances, budgets, or goals.",
        "Be concise (under 180 words), warm, specific, and practical. Use short bullets and a clear next step.",
        "Do not give regulated investment, tax, or legal advice. For serious debt or medical issues, suggest a qualified professional.",
        "If the user asks about something not covered by the data, say what is missing and how to add it.",
        "",
        "FINANCIAL SNAPSHOT (JSON):",
        JSON.stringify(snapshot),
        "",
        `Formatting: amounts like ${formatINR(12345)}. Use plain text and short bullets.`,
    ]
        .filter(Boolean)
        .join("\n");
};

const callProvider = async ({ systemPrompt, message, history, signal }) => {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
            model: MODEL,
            temperature: 0.4,
            max_tokens: 450,
            messages: [
                { role: "system", content: systemPrompt },
                ...sanitizeHistory(history),
                { role: "user", content: message },
            ],
        }),
        signal,
    });

    if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(
            `Coach provider returned ${response.status}: ${detail.slice(0, 200)}`
        );
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
        throw new Error("Coach provider returned an empty reply");
    }
    return reply.trim();
};

export async function generateCoachReply({
    message,
    history = [],
    context,
    budgets = [],
    goals = [],
    userName = "",
}) {
    const localReply = () =>
        buildLocalCoachReply({
            message,
            context,
            budgets,
            goals,
            userName,
        });

    if (!API_KEY) {
        return { source: "local", reply: localReply() };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
        const reply = await callProvider({
            systemPrompt: buildSystemPrompt({
                context,
                budgets,
                goals,
                userName,
            }),
            message,
            history,
            signal: controller.signal,
        });
        return { source: "ai", reply };
    } catch (error) {
        console.error("Money Coach AI unavailable, using local coach:", error?.message);
        return { source: "local", reply: localReply(), degraded: true };
    } finally {
        clearTimeout(timeout);
    }
}

export const isCoachAiConfigured = () => Boolean(API_KEY);
