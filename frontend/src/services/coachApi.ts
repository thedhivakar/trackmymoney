export interface CoachHistoryMessage {
    role: "user" | "assistant";
    content: string;
}

export interface CoachBudgetContext {
    category: string;
    limit: number;
    spent: number;
}

export interface CoachGoalContext {
    title: string;
    targetAmount: number;
    savedAmount: number;
}

export interface CoachClientContext {
    budgets: CoachBudgetContext[];
    goals: CoachGoalContext[];
}

export interface CoachChatResponse {
    reply: string;
    source: "ai" | "local";
    degraded?: boolean;
    aiConfigured?: boolean;
    suggestions?: string[];
}

const API_BASE = import.meta.env.VITE_API_URL ?? "";

export const coachApi = {
    async chat(
        message: string,
        history: CoachHistoryMessage[],
        context: CoachClientContext
    ): Promise<CoachChatResponse> {
        const res = await fetch(`${API_BASE}/api/coach/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ message, history, context }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(
                data?.message || "The Money Coach could not answer right now."
            );
        }

        return {
            reply: String(data?.reply || "").trim(),
            source: data?.source === "ai" ? "ai" : "local",
            degraded: Boolean(data?.degraded),
            aiConfigured: Boolean(data?.aiConfigured),
            suggestions: Array.isArray(data?.suggestions)
                ? data.suggestions.map(String)
                : [],
        };
    },
};
