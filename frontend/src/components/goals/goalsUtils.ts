export interface FinancialGoal {
    id: string;
    title: string;
    targetAmount: number;
    savedAmount: number;
}

export interface GoalDraft {
    title: string;
    targetAmount: number;
    savedAmount: number;
}

export interface GoalProgress {
    percent: number;
    remaining: number;
}

export const DEFAULT_GOALS_STORAGE_KEY = "tmm_financial_goals_v1";

export const DEFAULT_GOALS: FinancialGoal[] = [
    {
        id: "goal-emergency-fund",
        title: "Emergency Fund",
        targetAmount: 100000,
        savedAmount: 35000,
    },
    {
        id: "goal-travel",
        title: "Trip & Travel Fund",
        targetAmount: 40000,
        savedAmount: 12000,
    },
];

export const GOAL_INPUT_CLASSES =
    "h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none";

const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.max(0, Math.round(value))
    );

export const formatSpacedINR = (amount: number): string => `₹${formatINR(amount)}`;

export const getGoalProgress = (goal: FinancialGoal): GoalProgress => {
    const percent =
        goal.targetAmount > 0
            ? Math.min(
                  100,
                  Math.round((goal.savedAmount / goal.targetAmount) * 100)
              )
            : 0;

    return {
        percent,
        remaining: Math.max(0, goal.targetAmount - goal.savedAmount),
    };
};

export const loadGoals = (storageKey: string): FinancialGoal[] => {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return DEFAULT_GOALS;

        const parsed = JSON.parse(raw) as FinancialGoal[];
        return Array.isArray(parsed) && parsed.length > 0
            ? parsed
            : DEFAULT_GOALS;
    } catch {
        return DEFAULT_GOALS;
    }
};

/**
 * Persists goals to localStorage and returns a human-readable error, if any.
 */
export const persistGoals = (
    storageKey: string,
    goals: FinancialGoal[]
): string | null => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(goals));
        return null;
    } catch {
        return "Your browser storage is full or unavailable.";
    }
};
