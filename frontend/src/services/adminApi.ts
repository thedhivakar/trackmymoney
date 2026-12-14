import type { AdminOverview } from "../types/admin";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

export const adminApi = {
    async overview(): Promise<AdminOverview> {
        const res = await fetch(`${API_BASE}/api/admin/overview`, {
            credentials: "include",
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(
                data?.message || "Unable to load the administrator overview."
            );
        }

        return data as AdminOverview;
    },
};
