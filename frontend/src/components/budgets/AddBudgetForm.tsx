import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save, Wallet, X } from "lucide-react";
import type { TransactionCategory } from "../../types/finance";
import { type BudgetDraft } from "./budgetsUtils";

export interface AddBudgetFormProps {
    availableCategories: TransactionCategory[];
    defaultCategory?: TransactionCategory;
    onCreate: (draft: BudgetDraft) => boolean;
    onCancel?: () => void;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

export const AddBudgetForm: React.FC<AddBudgetFormProps> = ({
    availableCategories,
    defaultCategory,
    onCreate,
    onCancel,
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
        <form onSubmit={handleSubmit} className="space-y-4">
            {noCategoriesLeft ? (
                <div className="flex items-start gap-2 rounded-2xl border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 py-3 text-[11px] leading-relaxed text-[#9A6B0A]">
                    <Wallet className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        Every expense category already has a budget. Edit an
                        existing budget to change its limit.
                    </span>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="new-budget-category"
                            className={labelClasses}
                        >
                            Category
                        </label>
                        <select
                            id="new-budget-category"
                            value={category}
                            onChange={(event) =>
                                setCategory(
                                    event.target.value as TransactionCategory
                                )
                            }
                            className={`${inputClasses} cursor-pointer`}
                            autoFocus
                        >
                            {availableCategories.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="new-budget-limit"
                            className={labelClasses}
                        >
                            Monthly limit (₹)
                        </label>
                        <input
                            id="new-budget-limit"
                            type="number"
                            min="1"
                            step="1"
                            value={limitInput}
                            onChange={(event) =>
                                setLimitInput(event.target.value)
                            }
                            placeholder="0"
                            className={inputClasses}
                        />
                    </div>

                    <p className="text-[10.5px] leading-relaxed text-[#A8A29E] sm:col-span-2">
                        Budgets reset every month and only track expenses in
                        this category.
                    </p>
                </div>
            )}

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
                    disabled={noCategoriesLeft}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#825806] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Save className="h-3.5 w-3.5" />
                    Save Budget
                </button>
            </div>
        </form>
    );
};

export default AddBudgetForm;
