import { useEffect, useState } from "react";
import {
    DEFAULT_GOALS_STORAGE_KEY,
    loadGoals,
    type FinancialGoal,
} from "../goals/goalsUtils";

export function useStoredGoals(
    storageKey: string = DEFAULT_GOALS_STORAGE_KEY
): FinancialGoal[] {
    const [goals, setGoals] = useState<FinancialGoal[]>(() =>
        loadGoals(storageKey)
    );

    useEffect(() => {
        const refresh = () => {
            setGoals(loadGoals(storageKey));
        };

        window.addEventListener("storage", refresh);
        window.addEventListener("focus", refresh);

        return () => {
            window.removeEventListener("storage", refresh);
            window.removeEventListener("focus", refresh);
        };
    }, [storageKey]);

    return goals;
}
