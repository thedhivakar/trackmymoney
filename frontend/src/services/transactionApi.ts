import type { Transaction } from "../types/finance";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

interface RawTransaction extends Omit<Transaction, "id"> {
    id?: string;
    _id?: string;
}

const normalizeTransaction = (item: RawTransaction): Transaction => ({
    ...item,
    id: item.id ?? item._id ?? "",
});

export const transactionApi = {
    async list(): Promise<Transaction[]> {
        const res = await fetch(`${API_BASE}/api/transactions`, {
            credentials: "include",
        });
        if (res.status === 401) {
            return [];
        }
        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(
                errData?.message || "Failed to load transactions from MongoDB."
            );
        }
        const data = await res.json();
        const items: RawTransaction[] = Array.isArray(data)
            ? data
            : Array.isArray(data?.transactions)
                ? data.transactions
                : [];
        return items.map(normalizeTransaction);
    },

    async create(payload: Omit<Transaction, "id">): Promise<Transaction> {
        const res = await fetch(`${API_BASE}/api/transactions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Failed to create transaction.");
        }
        return normalizeTransaction(data?.transaction ?? data);
    },

    async update(updated: Transaction): Promise<Transaction> {
        const res = await fetch(`${API_BASE}/api/transactions/${updated.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(updated),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Failed to update transaction.");
        }
        return normalizeTransaction(data?.transaction ?? data);
    },

    async remove(id: string): Promise<void> {
        const res = await fetch(`${API_BASE}/api/transactions/${id}`, {
            method: "DELETE",
            credentials: "include",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Failed to delete transaction.");
        }
    },
};