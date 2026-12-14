import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save, X } from "lucide-react";
import {
    type FinancialGoal,
    type GoalDraft,
} from "./goalsUtils";

export interface GoalEditFormProps {
    goal: FinancialGoal;
    onCancel: () => void;
    onSubmit: (draft: GoalDraft) => boolean;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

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
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="edit-goal-title" className={labelClasses}>
                        Goal name
                    </label>
                    <input
                        id="edit-goal-title"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Goal name"
                        className={inputClasses}
                    />
                </div>

                <div>
                    <label htmlFor="edit-goal-target" className={labelClasses}>
                        Target amount
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                            ₹
                        </span>
                        <input
                            id="edit-goal-target"
                            type="number"
                            min="1"
                            step="1"
                            value={targetInput}
                            onChange={(event) =>
                                setTargetInput(event.target.value)
                            }
                            placeholder="0"
                            className={`${inputClasses} pl-7`}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="edit-goal-saved" className={labelClasses}>
                        Saved so far
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                            ₹
                        </span>
                        <input
                            id="edit-goal-saved"
                            type="number"
                            min="0"
                            step="1"
                            value={savedInput}
                            onChange={(event) => setSavedInput(event.target.value)}
                            placeholder="0"
                            className={`${inputClasses} pl-7`}
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#EFECE4] pt-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                </button>
                <button
                    type="submit"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#825806]"
                >
                    <Save className="h-3.5 w-3.5" />
                    Update goal
                </button>
            </div>
        </form>
    );
};

export default GoalEditForm;
