import React, { useState } from "react";
import { Plus } from "lucide-react";

export interface GoalContributionFormProps {
    onContribute: (amount: number) => boolean;
}

export const GoalContributionForm: React.FC<GoalContributionFormProps> = ({
    onContribute,
}) => {
    const [amount, setAmount] = useState("");

    const handleSave = () => {
        const parsed = Number(amount);
        if (onContribute(parsed)) {
            setAmount("");
        }
    };

    return (
        <div className="flex items-center gap-2">
            <input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        handleSave();
                    }
                }}
                placeholder="+ Add ₹"
                aria-label="Contribution amount"
                className="h-8 w-24 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none"
            />
            <button
                type="button"
                onClick={handleSave}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
            >
                <Plus className="h-3 w-3" />
                <span>Save</span>
            </button>
        </div>
    );
};

export default GoalContributionForm;
