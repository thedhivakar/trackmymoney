import React from "react";
import { Plus } from "lucide-react";
import type { TransactionCategory } from "../../types/finance";
import { CATEGORY_META } from "../transactions/transactionUtils";
import { type UnbudgetedSpend, formatSpacedINR } from "./budgetsUtils";

export interface BudgetUnbudgetedProps {
    items: UnbudgetedSpend[];
    onQuickAdd: (category: TransactionCategory) => void;
}

export const BudgetUnbudgeted: React.FC<BudgetUnbudgetedProps> = ({
    items,
    onQuickAdd,
}) => {
    if (items.length === 0) return null;

    return (
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Unbudgeted spending
                    </h2>
                    <p className="mt-0.5 text-[11.5px] text-[#78716C]">
                        These categories have spending this month but no limit
                        yet.
                    </p>
                </div>
                <span className="rounded-full bg-[#F5F2EB] px-2.5 py-1 text-[10.5px] font-semibold text-[#78716C]">
                    {items.length} categor{items.length === 1 ? "y" : "ies"}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {items.map(({ category, amount }) => {
                    const meta =
                        CATEGORY_META[category] ?? CATEGORY_META.Shopping;
                    const CategoryIcon = meta.icon;

                    return (
                        <div
                            key={category}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-3 py-2.5"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <span
                                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${meta.iconBox}`}
                                >
                                    <CategoryIcon className="h-3.5 w-3.5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-[11.5px] font-semibold text-[#1C1917]">
                                        {category}
                                    </p>
                                    <p className="text-[10.5px] tabular-nums text-[#78716C]">
                                        {formatSpacedINR(amount)} spent
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => onQuickAdd(category)}
                                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 text-[10.5px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                            >
                                <Plus className="h-3 w-3" />
                                <span>Budget</span>
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BudgetUnbudgeted;
