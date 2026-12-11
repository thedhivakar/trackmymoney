import React, { useState } from "react";
import type { FormEvent } from "react";
import { Check, X } from "lucide-react";
import type { TransactionCategory } from "../../types/finance";
import {
    BUDGETABLE_CATEGORIES,
    BUDGET_INPUT_CLASSES,
    type Budget,
    type BudgetDraft,
} from "./budgetsUtils";

export interface BudgetEditFormProps {
    budget: Budget;
    onCancel: () => void;
    onSubmit: (draft: BudgetDraft) => boolean;
}

export const BudgetEditForm: React.FC<BudgetEditFormProps> = ({
    budget,
    onCancel,
    onSubmit,
}) => {
    const [category, setCategory] = useState<TransactionCategory>(
        budget.category
    );
    const [limitInput, setLimitInput] = useState(String(budget.limit));

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit({ category, limit: Number(limitInput) });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <select
                    value={category}
                    onChange={(e) =>
                        setCategory(e.target.value as TransactionCategory)
                    }
                    aria-label="Edit budget category"
                    className={`${BUDGET_INPUT_CLASSES} cursor-pointer`}
                >
                    {BUDGETABLE_CATEGORIES.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
                <input
                    type="number"
                    min="1"
                    step="1"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    placeholder="Monthly limit (₹)"
                    aria-label="Edit monthly budget limit"
                    className={BUDGET_INPUT_CLASSES}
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

export default BudgetEditForm;
