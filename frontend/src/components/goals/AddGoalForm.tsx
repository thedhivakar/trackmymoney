import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save } from "lucide-react";
import { GOAL_INPUT_CLASSES, type GoalDraft } from "./goalsUtils";

export interface AddGoalFormProps {
    onCreate: (draft: GoalDraft) => boolean;
}

export const AddGoalForm: React.FC<AddGoalFormProps> = ({ onCreate }) => {
    const [title, setTitle] = useState("");
    const [targetInput, setTargetInput] = useState("");
    const [savedInput, setSavedInput] = useState("");

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const created = onCreate({
            title,
            targetAmount: Number(targetInput),
            savedAmount: Number(savedInput || 0),
        });

        if (created) {
            setTitle("");
            setTargetInput("");
            setSavedInput("");
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs sm:grid-cols-4"
        >
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Goal name (e.g., New Laptop)"
                aria-label="Goal name"
                className={GOAL_INPUT_CLASSES}
            />
            <input
                type="number"
                min="1"
                step="1"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="Target amount (₹)"
                aria-label="Target amount"
                className={GOAL_INPUT_CLASSES}
            />
            <input
                type="number"
                min="0"
                step="1"
                value={savedInput}
                onChange={(e) => setSavedInput(e.target.value)}
                placeholder="Already saved (₹, optional)"
                aria-label="Already saved amount"
                className={GOAL_INPUT_CLASSES}
            />
            <button
                type="submit"
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
            >
                <Save className="h-3.5 w-3.5" />
                <span>Save Goal</span>
            </button>
        </form>
    );
};

export default AddGoalForm;
