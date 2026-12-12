import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save, X } from "lucide-react";
import type { TransactionCategory } from "../../types/finance";
import {
    BUDGETABLE_CATEGORIES,
    type Budget,
    type BudgetDraft,
} from "./budgetsUtils";

export interface BudgetEditFormProps {
    budget: Budget;
    onCancel: () => void;
    onSubmit: (draft: BudgetDraft) => boolean;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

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
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="edit-budget-category"
                        className={labelClasses}
                    >
                        Category
                    </label>
                    <select
                        id="edit-budget-category"
                        value={category}
                        onChange={(event) =>
                            setCategory(
                                event.target.value as TransactionCategory
                            )
                        }
                        className={`${inputClasses} cursor-pointer`}
                    >
                        {BUDGETABLE_CATEGORIES.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="edit-budget-limit" className={labelClasses}>
                        Monthly limit (₹)
                    </label>
                    <input
                        id="edit-budget-limit"
                        type="number"
                        min="1"
                        step="1"
                        value={limitInput}
                        onChange={(event) => setLimitInput(event.target.value)}
                        placeholder="0"
                        className={inputClasses}
                    />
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
                    Update budget
                </button>
            </div>
        </form>
    );
};

export default BudgetEditForm;
