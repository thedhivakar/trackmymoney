import React, { useEffect, useState } from "react";

export interface FinancialGoal {
    id: string;
    title: string;
    targetAmount: number;
    savedAmount: number;
}

export interface GoalsPageProps {
    storageKey?: string;
}

const DEFAULT_GOALS: FinancialGoal[] = [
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

const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.max(0, Math.round(value))
    );

const formatSpacedINR = (amount: number): string => `₹${formatINR(amount)}`;

export const GoalsPage: React.FC<GoalsPageProps> = ({
    storageKey = "tmm_financial_goals_v1",
}) => {
    const [goals, setGoals] = useState<FinancialGoal[]>(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            if (!raw) return DEFAULT_GOALS;
            const parsed = JSON.parse(raw) as FinancialGoal[];
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_GOALS;
        } catch {
            return DEFAULT_GOALS;
        }
    });

    const [showAddForm, setShowAddForm] = useState(false);
    const [title, setTitle] = useState("");
    const [targetInput, setTargetInput] = useState("");
    const [savedInput, setSavedInput] = useState("");
    const [topUpAmounts, setTopUpAmounts] = useState<Record<string, string>>({});

    const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editTarget, setEditTarget] = useState("");
    const [editSaved, setEditSaved] = useState("");

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(goals));
        } catch {
            // Ignore storage quota errors
        }
    }, [goals, storageKey]);

    const handleCreateGoal = (e: React.FormEvent) => {
        e.preventDefault();
        const cleanTitle = title.trim();
        const targetNum = Number(targetInput);
        const savedNum = Number(savedInput || 0);

        if (!cleanTitle || !Number.isFinite(targetNum) || targetNum <= 0) return;

        const newGoal: FinancialGoal = {
            id: `goal-${Date.now()}`,
            title: cleanTitle,
            targetAmount: Math.round(targetNum),
            savedAmount: Math.max(
                0,
                Math.round(Number.isFinite(savedNum) ? savedNum : 0)
            ),
        };

        setGoals((prev) => [newGoal, ...prev]);
        setTitle("");
        setTargetInput("");
        setSavedInput("");
        setShowAddForm(false);
    };

    const handleStartEdit = (goal: FinancialGoal) => {
        setEditingGoalId(goal.id);
        setEditTitle(goal.title);
        setEditTarget(String(goal.targetAmount));
        setEditSaved(String(goal.savedAmount));
    };

    const handleCancelEdit = () => {
        setEditingGoalId(null);
        setEditTitle("");
        setEditTarget("");
        setEditSaved("");
    };

    const handleSaveEdit = (goalId: string, e: React.FormEvent) => {
        e.preventDefault();
        const cleanTitle = editTitle.trim();
        const targetNum = Number(editTarget);
        const savedNum = Number(editSaved);

        if (!cleanTitle || !Number.isFinite(targetNum) || targetNum <= 0) return;
        if (!Number.isFinite(savedNum) || savedNum < 0) return;

        setGoals((prev) =>
            prev.map((g) =>
                g.id === goalId
                    ? {
                        ...g,
                        title: cleanTitle,
                        targetAmount: Math.round(targetNum),
                        savedAmount: Math.round(savedNum),
                    }
                    : g
            )
        );
        handleCancelEdit();
    };

    const handleAddContribution = (goalId: string) => {
        const rawAmt = Number(topUpAmounts[goalId]);
        if (!Number.isFinite(rawAmt) || rawAmt <= 0) return;

        setGoals((prev) =>
            prev.map((g) =>
                g.id === goalId
                    ? { ...g, savedAmount: Math.max(0, Math.round(g.savedAmount + rawAmt)) }
                    : g
            )
        );
        setTopUpAmounts((prev) => ({ ...prev, [goalId]: "" }));
    };

    const handleDeleteGoal = (goalId: string) => {
        if (editingGoalId === goalId) {
            handleCancelEdit();
        }
        setGoals((prev) => prev.filter((g) => g.id !== goalId));
    };

    return (
        <div className="font-inter space-y-6 p-6 text-stone-900 sm:p-8">
            {/* Header with Top-Right Add Button */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        Goals
                    </h1>
                    <p className="mt-0.5 text-xs text-[#78716C]">
                        Track saving milestones and target progress
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowAddForm((prev) => !prev)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
                >
                    <span>{showAddForm ? "× Cancel" : "+ Add Goal"}</span>
                </button>
            </div>

            {/* Collapsible Add Goal Form */}
            {showAddForm && (
                <form
                    onSubmit={handleCreateGoal}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs sm:grid-cols-4"
                >
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Goal name (e.g., New Laptop)"
                        className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none"
                    />
                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={targetInput}
                        onChange={(e) => setTargetInput(e.target.value)}
                        placeholder="Target amount (₹)"
                        className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none"
                    />
                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={savedInput}
                        onChange={(e) => setSavedInput(e.target.value)}
                        placeholder="Already saved (₹, optional)"
                        className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="h-9 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
                    >
                        Save Goal
                    </button>
                </form>
            )}

            {/* Goals List */}
            {goals.length === 0 ? (
                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center text-xs text-[#78716C]">
                    No goals yet. Click &ldquo;+ Add Goal&rdquo; above to create one.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {goals.map((goal) => {
                        const pct =
                            goal.targetAmount > 0
                                ? Math.min(
                                    100,
                                    Math.round((goal.savedAmount / goal.targetAmount) * 100)
                                )
                                : 0;
                        const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
                        const isEditing = editingGoalId === goal.id;

                        return (
                            <div
                                key={goal.id}
                                className="space-y-4 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs"
                            >
                                {isEditing ? (
                                    <form
                                        onSubmit={(e) => handleSaveEdit(goal.id, e)}
                                        className="space-y-3"
                                    >
                                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                            <input
                                                type="text"
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                placeholder="Goal name"
                                                aria-label="Edit goal name"
                                                className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
                                            />
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={editTarget}
                                                onChange={(e) => setEditTarget(e.target.value)}
                                                placeholder="Target (₹)"
                                                aria-label="Edit target amount"
                                                className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
                                            />
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={editSaved}
                                                onChange={(e) => setEditSaved(e.target.value)}
                                                placeholder="Saved (₹)"
                                                aria-label="Edit saved amount"
                                                className="h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 focus:border-[#9A6B0A] focus:outline-none"
                                            />
                                        </div>
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                className="h-8 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="h-8 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                                            >
                                                Update
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h2 className="text-sm font-semibold text-[#1C1917]">
                                                    {goal.title}
                                                </h2>
                                                <p className="mt-0.5 text-[11.5px] tabular-nums text-[#78716C]">
                                                    {formatSpacedINR(goal.savedAmount)} saved of{" "}
                                                    {formatSpacedINR(goal.targetAmount)} ({pct}%)
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => handleStartEdit(goal)}
                                                    className="cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteGoal(goal.id)}
                                                    className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium text-[#C8372D] transition hover:bg-[#FCEAEA]"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>

                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                            <div
                                                className="h-full rounded-full bg-[#9A6B0A] transition-all duration-300"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                            <span className="text-[11.5px] tabular-nums text-[#78716C]">
                                                Remaining: {formatSpacedINR(remaining)}
                                            </span>

                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    value={topUpAmounts[goal.id] ?? ""}
                                                    onChange={(e) =>
                                                        setTopUpAmounts((prev) => ({
                                                            ...prev,
                                                            [goal.id]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="+ Add ₹"
                                                    className="h-8 w-24 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => handleAddContribution(goal.id)}
                                                    className="h-8 cursor-pointer rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                                                >
                                                    Save
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default GoalsPage;