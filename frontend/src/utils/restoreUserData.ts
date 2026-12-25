import type { AuthUser } from "../types/finance";
import { DEFAULT_BUDGETS_STORAGE_KEY } from "../components/budgets/budgetsUtils";
import { DEFAULT_ACCOUNTS_STORAGE_KEY } from "../components/accounts/accountsUtils";
import { DEFAULT_GOALS_STORAGE_KEY } from "../components/goals/goalsUtils";
import { DEFAULT_BILLS_STORAGE_KEY } from "../components/bills/billsUtils";

export const DEFAULT_LOANS_STORAGE_KEY = "track-my-money:loans";

const DEMO_MARKER_PREFIX = "tmm_demo_seed_version_";

const STORAGE_GROUPS = [
    { key: DEFAULT_BUDGETS_STORAGE_KEY, snapshot: "budgets" as const },
    { key: DEFAULT_ACCOUNTS_STORAGE_KEY, snapshot: "accounts" as const },
    { key: DEFAULT_GOALS_STORAGE_KEY, snapshot: "goals" as const },
    { key: DEFAULT_BILLS_STORAGE_KEY, snapshot: "bills" as const },
    { key: DEFAULT_LOANS_STORAGE_KEY, snapshot: "loans" as const },
];

const readRaw = (key: string): string | null => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const writeRaw = (key: string, value: string): void => {
    try {
        localStorage.setItem(key, value);
    } catch {
        /* Ignore unavailable browser storage. */
    }
};

const hasItems = (raw: string | null): boolean => {
    if (!raw) return false;
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0;
    } catch {
        return false;
    }
};

const SEEDED_ROW_IDS: Record<(typeof STORAGE_GROUPS)[number]["snapshot"], Set<string>> = {
    budgets: new Set([
        "budget-food-dining", "budget-groceries", "budget-bills-utilities",
        "budget-travel", "budget-shopping", "budget-entertainment", "budget-health",
    ]),
    accounts: new Set([
        "account-hdfc-savings", "account-upi-wallet", "account-cash", "account-sip",
    ]),
    goals: new Set([
        "goal-emergency-fund", "goal-goa-trip", "goal-new-laptop", "goal-travel",
    ]),
    bills: new Set(["bill-rent", "bill-netflix", "bill-broadband"]),
    loans: new Set(["loan-education"]),
};

const removeSeededRows = (
    key: (typeof STORAGE_GROUPS)[number]["snapshot"],
    raw: string | null
): string | null => {
    if (!raw) return null;
    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return raw;
        const ids = SEEDED_ROW_IDS[key];
        return JSON.stringify(parsed.filter((item) => {
            if (!item || typeof item !== "object" || !("id" in item)) return true;
            return typeof item.id !== "string" || !ids.has(item.id);
        }));
    } catch {
        return raw;
    }
};

/**
 * Applies a freshly generated demo snapshot once per seed version, so testing
 * data shows up on every page even when the browser already has local lists.
 * Later edits by the user are preserved because the version marker matches.
 */
const applyDemoSnapshot = (user: AuthUser, suffix: string): void => {
    const version = user.demoSeedVersion?.trim();
    if (!version) return;

    const markerKey = `${DEMO_MARKER_PREFIX}${suffix}`;
    if (readRaw(markerKey) === JSON.stringify(version)) return;

    for (const { key, snapshot: snapshotKey } of STORAGE_GROUPS) {
        const items = user.financeSnapshot?.[snapshotKey];
        if (!Array.isArray(items) || items.length === 0) continue;
        const serialized = JSON.stringify(items);
        writeRaw(`${key}_${suffix}`, serialized);
        writeRaw(key, serialized);
    }

    writeRaw(markerKey, JSON.stringify(version));
};

/**
 * Brings back all page data after signing in:
 * 1. Applies a server-seeded demo snapshot when its version is new.
 * 2. Copies legacy/guest localStorage lists into the user's own key.
 * 3. Restores the server-side finance snapshot when local storage is empty.
 * 4. Mirrors the selected user's lists into the shared keys read by Goals,
 *    Bills, Loans, AI Coach, TopNavbar and Overview.
 */
export function restoreUserData(user: AuthUser | null): void {
    if (!user || user.role === "admin") return;

    const suffix = encodeURIComponent(user.id || user.username || "guest");
    applyDemoSnapshot(user, suffix);
    const snapshot = user.financeSnapshot || {};

    for (const { key, snapshot: snapshotKey } of STORAGE_GROUPS) {
        const userKey = `${key}_${suffix}`;
        const userRaw = removeSeededRows(snapshotKey, readRaw(userKey));
        const sharedRaw = removeSeededRows(snapshotKey, readRaw(key));
        const snapshotItems = snapshot[snapshotKey];
        const snapshotRaw = removeSeededRows(snapshotKey,
            Array.isArray(snapshotItems) && snapshotItems.length > 0
                ? JSON.stringify(snapshotItems)
                : null);

        // Preserve the user's own saved lists first, then legacy guest lists,
        // then the server snapshot.
        const restored = hasItems(userRaw)
            ? userRaw
            : hasItems(sharedRaw)
              ? sharedRaw
              : snapshotRaw;

        if (restored !== null) {
            if (restored !== userRaw) writeRaw(userKey, restored);
            if (restored !== sharedRaw) writeRaw(key, restored);
        }
    }

    window.dispatchEvent(new Event("tmm:finance-storage"));
    window.dispatchEvent(new Event("storage"));
}

/** Sends the active user's lists to the backend so WhatsApp can answer about all features. */
export function syncFinanceSnapshot(): void {
    const payload: Record<string, unknown> = {};
    for (const { key, snapshot } of STORAGE_GROUPS) {
        const raw = readRaw(key);
        if (!raw) continue;
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) payload[snapshot] = parsed;
        } catch {
            /* Ignore malformed storage. */
        }
    }
    void fetch(`${import.meta.env.VITE_API_URL ?? ""}/api/whatsapp/sync`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    }).catch(() => {
        /* Sync is best-effort. */
    });
}
