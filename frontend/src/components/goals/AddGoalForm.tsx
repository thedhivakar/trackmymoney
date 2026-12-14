import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save, X } from "lucide-react";
import { type GoalDraft } from "./goalsUtils";

export interface AddGoalFormProps {
    onCreate: (draft: GoalDraft) => boolean;
    onCancel?: () => void;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

const TARGET_PRESETS = [10000, 50000, 100000, 500000];

export const AddGoalForm: React.FC<AddGoalFormProps> = ({
    onCreate,
    onCancel,
}) => {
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
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="new-goal-title" className={labelClasses}>
                        Goal name
                    </label>
                    <input
                        id="new-goal-title"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="e.g., New Laptop"
                        className={inputClasses}
                        autoFocus
                    />
                </div>

                <div>
                    <label htmlFor="new-goal-target" className={labelClasses}>
                        Target amount
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                            ₹
                        </span>
                        <input
                            id="new-goal-target"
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
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {TARGET_PRESETS.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => setTargetInput(String(preset))}
                                className="cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#78716C] transition hover:border-[#F4E3B2] hover:bg-[#FDF3D7] hover:text-[#9A6B0A]"
                            >
                                ₹{preset.toLocaleString("en-IN")}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label htmlFor="new-goal-saved" className={labelClasses}>
                        Already saved{" "}
                        <span className="normal-case tracking-normal text-[#C8C2B6]">
                            (optional)
                        </span>
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                            ₹
                        </span>
                        <input
                            id="new-goal-saved"
                            type="number"
                            min="0"
                            step="1"
                            value={savedInput}
                            onChange={(event) =>
                                setSavedInput(event.target.value)
                            }
                            placeholder="0"
                            className={`${inputClasses} pl-7`}
                        />
                    </div>
                    <p className="mt-1 text-[10px] leading-relaxed text-[#A8A29E]">
                        Add any amount you have already set aside.
                    </p>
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
                    Save Goal
                </button>
            </div>
        </form>
    );
};

export default AddGoalForm;
