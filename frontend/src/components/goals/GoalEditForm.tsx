import React, { useState } from "react";
import type { FormEvent } from "react";
import {
    Car,
    Gift,
    GraduationCap,
    HeartPulse,
    House,
    Laptop,
    PiggyBank,
    Plane,
    Save,
    Shield,
    Target,
    X,
} from "lucide-react";
import {
    DEFAULT_GOAL_ICON,
    GOAL_ICON_OPTIONS,
    type FinancialGoal,
    type GoalDraft,
    type GoalIconKey,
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

const ICONS: Record<GoalIconKey, React.ComponentType<{ className?: string }>> = {
    target: Target,
    "piggy-bank": PiggyBank,
    home: House,
    car: Car,
    plane: Plane,
    graduation: GraduationCap,
    heart: HeartPulse,
    laptop: Laptop,
    shield: Shield,
    gift: Gift,
};

export const GoalEditForm: React.FC<GoalEditFormProps> = ({ goal, onCancel, onSubmit }) => {
    const [title, setTitle] = useState(goal.title);
    const [targetInput, setTargetInput] = useState(String(goal.targetAmount));
    const [savedInput, setSavedInput] = useState(String(goal.savedAmount));
    const [icon, setIcon] = useState<GoalIconKey>(goal.icon ?? DEFAULT_GOAL_ICON);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit({
            title,
            targetAmount: Number(targetInput),
            savedAmount: Number(savedInput),
            icon,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="edit-goal-title" className={labelClasses}>Goal name</label>
                    <input id="edit-goal-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Goal name" className={inputClasses} />
                </div>

                <div className="sm:col-span-2">
                    <p className={labelClasses}>Choose icon</p>
                    <div className="flex flex-wrap gap-2">
                        {GOAL_ICON_OPTIONS.map((option) => {
                            const Icon = ICONS[option.key];
                            const active = icon === option.key;
                            return (
                                <button key={option.key} type="button" onClick={() => setIcon(option.key)} title={option.label} aria-label={option.label} aria-pressed={active} className={`grid h-10 w-10 cursor-pointer place-items-center rounded-xl border transition ${active ? "border-[#D4AF57] bg-[#FDF3D7] text-[#9A6B0A] shadow-sm" : "border-[#EAE5DA] bg-white text-[#78716C] hover:border-[#E3D8BE] hover:bg-[#FCFBF7]"}`}>
                                    <Icon className="h-4.5 w-4.5" />
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <label htmlFor="edit-goal-target" className={labelClasses}>Target amount</label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">₹</span>
                        <input id="edit-goal-target" type="number" min="1" step="1" value={targetInput} onChange={(event) => setTargetInput(event.target.value)} placeholder="0" className={`${inputClasses} pl-7`} />
                    </div>
                </div>

                <div>
                    <label htmlFor="edit-goal-saved" className={labelClasses}>Saved so far</label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">₹</span>
                        <input id="edit-goal-saved" type="number" min="0" step="1" value={savedInput} onChange={(event) => setSavedInput(event.target.value)} placeholder="0" className={`${inputClasses} pl-7`} />
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#EFECE4] pt-3">
                <button type="button" onClick={onCancel} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]">
                    <X className="h-3.5 w-3.5" />
                    Cancel
                </button>
                <button type="submit" className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#825806]">
                    <Save className="h-3.5 w-3.5" />
                    Update goal
                </button>
            </div>
        </form>
    );
};

export default GoalEditForm;
