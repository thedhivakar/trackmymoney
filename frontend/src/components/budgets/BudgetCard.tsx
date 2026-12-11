import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { CATEGORY_META } from "../transactions/transactionUtils";
import { BudgetEditForm } from "./BudgetEditForm";
import {
    type Budget,
    type BudgetDraft,
    formatSpacedINR,
    getBudgetProgress,
} from "./budgetsUtils";

export interface BudgetCardProps {
    budget: Budget;
    spent: number;
    isEditing: boolean;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: (draft: BudgetDraft) => boolean;
    onRemove: () => void;
}

const STATUS_STYLES = {
    safe: {
        bar: "bg-[#1B5E3A]",
        badge: "border-[#CBE6D6] bg-[#E6F4EC] text-[#1B5E3A]",
        label: "On track",
        value: "text-[#1B5E3A]",
    },
    warning: {
        bar: "bg-[#B45309]",
        badge: "border-[#F4D9A6] bg-[#FDF3D7] text-[#9A6B0A]",
        label: "Getting close",
        value: "text-[#9A6B0A]",
    },
    over: {
        bar: "bg-[#C8372D]",
        badge: "border-[#F3C7C3] bg-[#FCEAEA] text-[#C8372D]",
        label: "Over budget",
        value: "text-[#C8372D]",
    },
} as const;

export const BudgetCard: React.FC<BudgetCardProps> = ({
    budget,
    spent,
    isEditing,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onRemove,
}) => {
    const meta = CATEGORY_META[budget.category] ?? CATEGORY_META.Shopping;
    const CategoryIcon = meta.icon;
    const progress = getBudgetProgress(budget, spent);
    const styles = STATUS_STYLES[progress.status];
    const barWidth = Math.min(100, Math.max(0, progress.percent));

    return (
        <div
            className={`space-y-4 rounded-2xl border bg-white p-5 shadow-2xs ${
                progress.status === "over"
                    ? "border-[#F3C7C3]"
                    : "border-[#EAE5DA]"
            }`}
        >
            {isEditing ? (
                <>
                    <div className="flex items-center gap-2.5">
                        <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                        >
                            <CategoryIcon className="h-4 w-4" />
                        </span>
                        <div>
                            <h2 className="text-sm font-semibold text-[#1C1917]">
                                {budget.category}
                            </h2>
                            <p className="text-[11px] text-[#78716C]">
                                Edit the category or monthly limit
                            </p>
                        </div>
                    </div>
                    <BudgetEditForm
                        budget={budget}
                        onCancel={onCancelEdit}
                        onSubmit={onSaveEdit}
                    />
                </>
            ) : (
                <>
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                            <span
                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                            >
                                <CategoryIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="truncate text-sm font-semibold text-[#1C1917]">
                                    {budget.category}
                                </h2>
                                <p className="mt-0.5 text-[11.5px] tabular-nums text-[#78716C]">
                                    {formatSpacedINR(budget.limit)} / month
                                </p>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={onStartEdit}
                                aria-label={`Edit ${budget.category} budget`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                            >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
                            </button>
                            <button
                                type="button"
                                onClick={onRemove}
                                aria-label={`Remove ${budget.category} budget`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#C8372D] transition hover:bg-[#FCEAEA]"
                            >
                                <Trash2 className="h-3 w-3" />
                                <span>Remove</span>
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                            <span className="tabular-nums text-[#78716C]">
                                {formatSpacedINR(progress.spent)} spent
                            </span>
                            <span
                                className={`font-semibold tabular-nums ${styles.value}`}
                            >
                                {progress.percent}%
                            </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
                                style={{ width: `${barWidth}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${styles.badge}`}
                        >
                            {styles.label}
                        </span>
                        <span className="text-[11.5px] tabular-nums text-[#78716C]">
                            {progress.remaining < 0
                                ? `Over by ${formatSpacedINR(
                                      Math.abs(progress.remaining)
                                  )}`
                                : `${formatSpacedINR(
                                      progress.remaining
                                  )} remaining`}
                        </span>
                    </div>
                </>
            )}
        </div>
    );
};

export default BudgetCard;
