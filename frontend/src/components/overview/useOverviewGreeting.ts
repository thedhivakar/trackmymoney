import { useMemo } from "react";
import type { AuthUser } from "../../types/finance";
import {
    getDailyQuote,
    getLoginLabel,
    getTimeGreeting,
    getTodayLabel,
} from "./overviewUtils";

export function useOverviewGreeting(user?: AuthUser | null) {
    const greeting = useMemo(() => getTimeGreeting(), []);
    const quote = useMemo(() => getDailyQuote(), []);
    const dateLabel = useMemo(() => getTodayLabel(), []);
    const loginLabel = useMemo(() => getLoginLabel(user), [user]);

    return { greeting, quote, dateLabel, loginLabel };
}
