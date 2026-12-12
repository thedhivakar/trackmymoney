import React from "react";
import { PieChart } from "lucide-react";
import { CATEGORY_META, formatSpacedINR } from "../transactions/transactionUtils";
import type { CategorySpend } from "./overviewUtils";

export interface OverviewCategoriesProps {
    items: CategorySpend[];
}

const BAR_COLORS = [
    "bg-[#9A6B0A]",
    "bg-[#C08A1E]",
    "bg-[#D6A63C]",
    "bg-[#0B4F3A]",
    "bg-[#2E6B51]",
    "bg-[#A3201A]",
];

export const OverviewCategories: React.FC<OverviewCategoriesProps> = ({
    items,
}) => (
    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                <PieChart className="h-4 w-4" />
            </span>
            <div>
                <h2 className="text-sm font-semibold text-[#1C1917]">
                    Spending by Category
                </h2>
                <p className="text-[11px] text-[#78716C]">
                    Where your money goes
                </p>
            </div>
        </div>

        {items.length === 0 ? (
            <p className="mt-6 py-8 text-center text-xs text-[#78716C]">
                No expenses recorded yet.
            </p>
        ) : (
            <ul className="mt-5 space-y-4">
                {items.slice(0, 6).map((item, index) => {
                    const meta = CATEGORY_META[item.category];
                    const Icon = meta.icon;
                    const barColor = BAR_COLORS[index % BAR_COLORS.length];

                    return (
                        <li key={item.category}>
                            <div className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-2">
                                    <span
                                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${meta.iconBox}`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                    </span>
                                    <span className="truncate text-xs font-medium text-[#1C1917]">
                                        {item.category}
                                    </span>
                                </span>
                                <span className="shrink-0 text-[11.5px] tabular-nums text-[#78716C]">
                                    {formatSpacedINR(item.amount)} · {item.percent}%
                                </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                <div
                                    className={`h-full rounded-full ${barColor}`}
                                    style={{ width: `${Math.max(item.percent, 2)}%` }}
                                />
                            </div>
                        </li>
                    );
                })}
            </ul>
        )}
    </section>
);

export default OverviewCategories;
