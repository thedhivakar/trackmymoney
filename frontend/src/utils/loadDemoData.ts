import { API_BASE, authApi } from "../services/authApi";
import { restoreUserData } from "./restoreUserData";

export interface LoadDemoDataResult {
    transactionCount: number;
    year: number;
}

/**
 * Testing helper: asks the backend to generate full-year demo data for the
 * signed-in member, applies the new finance snapshot locally, and reloads so
 * every page reflects the fresh data.
 */
export async function loadDemoData(
    year: number = new Date().getFullYear()
): Promise<LoadDemoDataResult> {
    const res = await fetch(`${API_BASE}/api/demo-seed`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data?.message || "Could not load demo data.");
    }

    const freshUser = await authApi.me();
    if (freshUser) {
        restoreUserData(freshUser);
    }

    window.location.reload();
    return {
        transactionCount: Number(data?.transactionCount) || 0,
        year: Number(data?.year) || year,
    };
}
