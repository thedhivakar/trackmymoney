export type GoalIconKey =
    | "target"
    | "piggy-bank"
    | "home"
    | "car"
    | "plane"
    | "graduation"
    | "heart"
    | "laptop"
    | "shield"
    | "gift";

export interface FinancialGoal {
    id: string;
    title: string;
    targetAmount: number;
    savedAmount: number;
    icon?: GoalIconKey;
}

export interface GoalDraft {
    title: string;
    targetAmount: number;
    savedAmount: number;
    icon?: GoalIconKey;
}

export interface GoalProgress {
    percent: number;
    remaining: number;
}

export interface GoalSummary {
    totalGoals: number;
    totalTarget: number;
    totalSaved: number;
    remaining: number;
    overallPercent: number;
    achievedCount: number;
    inProgressCount: number;
}

export type GoalFilter = "all" | "in-progress" | "achieved";

export const DEFAULT_GOALS_STORAGE_KEY = "tmm_financial_goals_v1";

export const GOAL_ICON_OPTIONS: { key: GoalIconKey; label: string }[] = [
    { key: "target", label: "Goal" },
    { key: "piggy-bank", label: "Savings" },
    { key: "home", label: "Home" },
    { key: "car", label: "Car" },
    { key: "plane", label: "Travel" },
    { key: "graduation", label: "Education" },
    { key: "heart", label: "Health" },
    { key: "laptop", label: "Tech" },
    { key: "shield", label: "Emergency" },
    { key: "gift", label: "Gift" },
];

export const DEFAULT_GOAL_ICON: GoalIconKey = "target";

export const DEFAULT_GOALS: FinancialGoal[] = [
    {
        id: "goal-emergency-fund",
        title: "Emergency Fund",
        targetAmount: 100000,
        savedAmount: 35000,
        icon: "shield",
    },
    {
        id: "goal-travel",
        title: "Trip & Travel Fund",
        targetAmount: 40000,
        savedAmount: 12000,
        icon: "plane",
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
            ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
            : 0;
    return { percent, remaining: Math.max(0, goal.targetAmount - goal.savedAmount) };
};

export const isGoalAchieved = (goal: FinancialGoal): boolean =>
    goal.targetAmount > 0 && goal.savedAmount >= goal.targetAmount;

export const getGoalSummary = (goals: FinancialGoal[]): GoalSummary => {
    const totalTarget = goals.reduce((sum, goal) => sum + Math.max(0, goal.targetAmount), 0);
    const totalSaved = goals.reduce((sum, goal) => sum + Math.max(0, goal.savedAmount), 0);
    const achievedCount = goals.filter(isGoalAchieved).length;
    return {
        totalGoals: goals.length,
        totalTarget,
        totalSaved,
        remaining: Math.max(0, totalTarget - totalSaved),
        overallPercent: totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0,
        achievedCount,
        inProgressCount: goals.length - achievedCount,
    };
};

export const matchesGoalFilter = (goal: FinancialGoal, filter: GoalFilter): boolean => {
    if (filter === "achieved") return isGoalAchieved(goal);
    if (filter === "in-progress") return !isGoalAchieved(goal);
    return true;
};

const isGoalIconKey = (value: unknown): value is GoalIconKey =>
    typeof value === "string" && GOAL_ICON_OPTIONS.some((o) => o.key === value);

export const loadGoals = (storageKey: string): FinancialGoal[] => {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return DEFAULT_GOALS;
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return DEFAULT_GOALS;
        return parsed
            .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
            .map((item, index) => ({
                id: typeof item.id === "string" && item.id ? item.id : `goal-${index}`,
                title: typeof item.title === "string" ? item.title : "Goal",
                targetAmount: Math.max(0, Number(item.targetAmount) || 0),
                savedAmount: Math.max(0, Number(item.savedAmount) || 0),
                icon: isGoalIconKey(item.icon) ? item.icon : DEFAULT_GOAL_ICON,
            }));
    } catch {
        return DEFAULT_GOALS;
    }
};

/**
 * Persists goals to localStorage and returns a human-readable error, if any.
 */
export const persistGoals = (storageKey: string, goals: FinancialGoal[]): string | null => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(goals));
        return null;
    } catch {
        return "Your browser storage is full or unavailable.";
    }
};
