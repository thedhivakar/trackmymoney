import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save, Wallet } from "lucide-react";
import type { TransactionCategory } from "../../types/finance";
import {
    BUDGET_INPUT_CLASSES,
    type BudgetDraft,
} from "./budgetsUtils";

export interface AddBudgetFormProps {
    availableCategories: TransactionCategory[];
    defaultCategory?: TransactionCategory;
    onCreate: (draft: BudgetDraft) => boolean;
}

export const AddBudgetForm: React.FC<AddBudgetFormProps> = ({
    availableCategories,
    defaultCategory,
    onCreate,
}) => {
    const [category, setCategory] = useState<TransactionCategory>(
        defaultCategory ?? availableCategories[0] ?? "Food & Dining"
    );
    const [limitInput, setLimitInput] = useState("");

    const noCategoriesLeft = availableCategories.length === 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (noCategoriesLeft) return;

        const created = onCreate({
            category,
            limit: Number(limitInput),
        });

        if (created) {
            setLimitInput("");
            const remaining = availableCategories.filter(
                (item) => item !== category
            );
            if (remaining.length > 0) setCategory(remaining[0]);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs sm:grid-cols-[1.4fr_1fr_auto]"
        >
            {noCategoriesLeft ? (
                <div className="sm:col-span-3 flex items-center gap-2 text-xs text-[#78716C]">
                    <Wallet className="h-4 w-4 text-[#C8C2B6]" />
                    <span>
                        Every expense category already has a budget. Edit an
                        existing budget to change its limit.
                    </span>
                </div>
            ) : (
                <>
                    <select
                        value={category}
                        onChange={(e) =>
                            setCategory(e.target.value as TransactionCategory)
                        }
                        aria-label="Budget category"
                        className={`${BUDGET_INPUT_CLASSES} cursor-pointer`}
                    >
                        {availableCategories.map((item) => (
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
                        aria-label="Monthly budget limit"
                        className={BUDGET_INPUT_CLASSES}
                    />
                    <button
                        type="submit"
                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
                    >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Budget</span>
                    </button>
                </>
            )}
        </form>
    );
};

export default AddBudgetForm;
