import type { Transaction } from "../../types/finance";
import {
    DEFAULT_BUDGETS_STORAGE_KEY,
    getMonthlySpendingByCategory,
    loadBudgets,
} from "../budgets/budgetsUtils";
import {
    DEFAULT_GOALS_STORAGE_KEY,
    loadGoals,
} from "../goals/goalsUtils";
import type { CoachClientContext } from "../../services/coachApi";

export interface CoachChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: number;
}

export const COACH_STORAGE_KEY = "tmm_money_coach_chat_v1";

export const COACH_SUGGESTIONS = [
    "Where did I spend the most this month?",
    "Am I on track with my budgets?",
    "How can I save more next month?",
    "Compare this month with last month",
];

const createId = (): string =>
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const createCoachMessage = (
    role: CoachChatMessage["role"],
    content: string
): CoachChatMessage => ({
    id: createId(),
    role,
    content: content.trim(),
    createdAt: Date.now(),
});

export const loadCoachMessages = (): CoachChatMessage[] => {
    try {
        const raw = localStorage.getItem(COACH_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];

        return parsed
            .map((item): CoachChatMessage | null => {
                if (!item || typeof item !== "object") return null;
                const record = item as Record<string, unknown>;
                const role = record.role;
                const content = record.content;
                if (
                    (role !== "user" && role !== "assistant") ||
                    typeof content !== "string" ||
                    !content.trim()
                ) {
                    return null;
                }
                return {
                    id:
                        typeof record.id === "string" && record.id
                            ? record.id
                            : createId(),
                    role,
                    content: content.trim(),
                    createdAt:
                        typeof record.createdAt === "number"
                            ? record.createdAt
                            : Date.now(),
                };
            })
            .filter((item): item is CoachChatMessage => item !== null)
            .slice(-40);
    } catch {
        return [];
    }
};

export const persistCoachMessages = (messages: CoachChatMessage[]): void => {
    try {
        localStorage.setItem(
            COACH_STORAGE_KEY,
            JSON.stringify(messages.slice(-40))
        );
    } catch {
        // Conversation history is a convenience, not critical data.
    }
};

export const buildCoachContext = (
    transactions: Transaction[]
): CoachClientContext => {
    const spending = getMonthlySpendingByCategory(transactions);
    const budgets = loadBudgets(DEFAULT_BUDGETS_STORAGE_KEY).map((budget) => ({
        category: budget.category,
        limit: budget.limit,
        spent: spending.get(budget.category) ?? 0,
    }));
    const goals = loadGoals(DEFAULT_GOALS_STORAGE_KEY).map((goal) => ({
        title: goal.title,
        targetAmount: goal.targetAmount,
        savedAmount: goal.savedAmount,
    }));

    return { budgets, goals };
};

export const formatCoachTime = (timestamp: number): string =>
    new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(timestamp));
