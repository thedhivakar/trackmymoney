import React, { useState } from "react";
import type { FormEvent } from "react";
import { Check, X } from "lucide-react";
import {
    GOAL_INPUT_CLASSES,
    type FinancialGoal,
    type GoalDraft,
} from "./goalsUtils";

export interface GoalEditFormProps {
    goal: FinancialGoal;
    onCancel: () => void;
    onSubmit: (draft: GoalDraft) => boolean;
}

export const GoalEditForm: React.FC<GoalEditFormProps> = ({
    goal,
    onCancel,
    onSubmit,
}) => {
    const [title, setTitle] = useState(goal.title);
    const [targetInput, setTargetInput] = useState(String(goal.targetAmount));
    const [savedInput, setSavedInput] = useState(String(goal.savedAmount));

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit({
            title,
            targetAmount: Number(targetInput),
            savedAmount: Number(savedInput),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Goal name"
                    aria-label="Edit goal name"
                    className={GOAL_INPUT_CLASSES}
                />
                <input
                    type="number"
                    min="1"
                    step="1"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    placeholder="Target (₹)"
                    aria-label="Edit target amount"
                    className={GOAL_INPUT_CLASSES}
                />
                <input
                    type="number"
                    min="0"
                    step="1"
                    value={savedInput}
                    onChange={(e) => setSavedInput(e.target.value)}
                    placeholder="Saved (₹)"
                    aria-label="Edit saved amount"
                    className={GOAL_INPUT_CLASSES}
                />
            </div>
            <div className="flex items-center justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
                >
                    <X className="h-3 w-3" />
                    <span>Cancel</span>
                </button>
                <button
                    type="submit"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                >
                    <Check className="h-3 w-3" />
                    <span>Update</span>
                </button>
            </div>
        </form>
    );
};

export default GoalEditForm;
