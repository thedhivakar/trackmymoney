export interface WhatsAppStatus {
    connected: boolean;
    number: string;
    linkedAt: string | null;
    provider: {
        configured: boolean;
        mode: "live" | "mock";
        signatureRequired: boolean;
    };
    webhook: {
        path: string;
        verifyToken: string;
    };
    snapshot: {
        budgets: number;
        goals: number;
        updatedAt: string | null;
    };
}

export interface WhatsAppLinkCode {
    code: string;
    expiresAt: string;
    instructions: string[];
}

export interface WhatsAppSimulationResult {
    reply: string;
    action: {
        type: "transaction-created";
        transaction: {
            id: string;
            title: string;
            amount: number;
            category: string;
            type: string;
            date: string;
        };
    } | null;
    connected: boolean;
}

export interface WhatsAppContextPayload {
    budgets: {
        category: string;
        limit: number;
        spent: number;
    }[];
    goals: {
        title: string;
        targetAmount: number;
        savedAmount: number;
    }[];
}

const API_BASE = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
        credentials: "include",
        ...init,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data?.message || "WhatsApp request failed.");
    }
    return data as T;
}

export const whatsappApi = {
    status: () => request<WhatsAppStatus>("/api/whatsapp/status"),

    generateLinkCode: () =>
        request<WhatsAppLinkCode>("/api/whatsapp/link", { method: "POST" }),

    unlink: () =>
        request<WhatsAppStatus & { ok: boolean }>("/api/whatsapp/unlink", {
            method: "POST",
        }),

    simulate: (message: string) =>
        request<WhatsAppSimulationResult>("/api/whatsapp/simulate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
        }),

    syncContext: (payload: WhatsAppContextPayload) =>
        request<{ ok: boolean; budgets: number; goals: number }>(
            "/api/whatsapp/context",
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            }
        ),
};
