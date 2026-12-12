import { useCallback, useEffect, useRef } from "react";
import type { Transaction } from "../../types/finance";
import { whatsappApi } from "../../services/whatsappApi";
import { buildWhatsAppContextPayload } from "./whatsappUtils";

/**
 * Keeps the server-side copy of budgets and goals fresh so WhatsApp
 * replies can reference them. Runs on mount, on window focus, and when
 * the budgets/goals hooks announce a change in this tab.
 */
export function useWhatsAppContextSync(
    enabled: boolean,
    transactions: Transaction[]
) {
    const syncingRef = useRef(false);

    const syncNow = useCallback(async () => {
        if (!enabled || syncingRef.current) return;
        syncingRef.current = true;
        try {
            const payload = buildWhatsAppContextPayload(transactions);
            await whatsappApi.syncContext(payload);
        } catch (error) {
            console.error("WhatsApp context sync failed:", error);
        } finally {
            syncingRef.current = false;
        }
    }, [enabled, transactions]);

    useEffect(() => {
        if (!enabled) return;

        const timer = window.setTimeout(() => {
            void syncNow();
        }, 1200);

        const handleChange = () => {
            void syncNow();
        };

        window.addEventListener("focus", handleChange);
        window.addEventListener("storage", handleChange);
        window.addEventListener("tmm:finance-context-changed", handleChange);

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener("focus", handleChange);
            window.removeEventListener("storage", handleChange);
            window.removeEventListener(
                "tmm:finance-context-changed",
                handleChange
            );
        };
    }, [enabled, syncNow]);

    return { syncNow };
}
