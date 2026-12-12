import {
    ArrowLeftRight,
    Gauge,
    LayoutList,
    Lightbulb,
    PieChart,
    PlusCircle,
    Target,
    Wallet,
    type LucideIcon,
} from "lucide-react";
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
import type { WhatsAppContextPayload } from "../../services/whatsappApi";

export interface WhatsAppChatMessage {
    id: string;
    from: "user" | "bot";
    content: string;
    createdAt: number;
}

export interface WhatsAppCommand {
    command: string;
    example: string;
    description: string;
    icon: LucideIcon;
}

export const WHATSAPP_COMMANDS: WhatsAppCommand[] = [
    {
        command: "summary",
        example: "summary",
        description: "This month's income, spending, net and top categories.",
        icon: LayoutList,
    },
    {
        command: "spend",
        example: "spend",
        description: "Where your money went, ranked by category.",
        icon: PieChart,
    },
    {
        command: "add expense",
        example: "add 250 food lunch",
        description: "Record an expense with an optional note and account.",
        icon: PlusCircle,
    },
    {
        command: "add income",
        example: "add income 5000 freelance",
        description: "Record money received and update your net.",
        icon: Wallet,
    },
    {
        command: "budget",
        example: "budget",
        description: "Check monthly limits, category usage and overspend.",
        icon: Gauge,
    },
    {
        command: "goals",
        example: "goals",
        description: "See savings goal progress and what is left.",
        icon: Target,
    },
    {
        command: "compare",
        example: "compare",
        description: "Compare this month with last month's spending.",
        icon: ArrowLeftRight,
    },
    {
        command: "save",
        example: "save",
        description: "Get a practical saving tip based on your spending.",
        icon: Lightbulb,
    },
];

export const WHATSAPP_WELCOME: WhatsAppChatMessage = {
    id: "whatsapp-welcome",
    from: "bot",
    content:
        "Hi! I am the Track My Money WhatsApp bot. \u{1F44B}\n\nTry *summary*, *budget*, or *add 250 food lunch*.\n\nReply *help* to see everything I can do.",
    createdAt: Date.now(),
};

const createId = (): string =>
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const createWhatsAppMessage = (
    from: WhatsAppChatMessage["from"],
    content: string
): WhatsAppChatMessage => ({
    id: createId(),
    from,
    content: content.trim(),
    createdAt: Date.now(),
});

export const formatChatTime = (timestamp: number): string =>
    new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(timestamp));

export const formatLinkedAt = (value: string | null): string => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
};

export const maskPhone = (value: string): string => {
    const digits = String(value || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length <= 4) return digits;
    return `${"\u2022".repeat(Math.max(0, digits.length - 4))}${digits.slice(
        -4
    )}`;
};

export const buildWhatsAppContextPayload = (
    transactions: Transaction[]
): WhatsAppContextPayload => {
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
