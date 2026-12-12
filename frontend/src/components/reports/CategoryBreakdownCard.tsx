import React, { useState } from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    ChevronDown,
    ChevronUp,
    PieChart,
} from "lucide-react";
import { CATEGORY_META } from "../transactions/transactionUtils";
import {
    formatSpacedINR,
    type CategoryBreakdownRow,
} from "./reportUtils";

export interface CategoryBreakdownCardProps {
    rows: CategoryBreakdownRow[];
    comparisonLabel: string;
}

const BAR_COLORS = [
    "bg-[#9A6B0A]",
    "bg-[#C08A1E]",
    "bg-[#D6A63C]",
    "bg-[#1B5E3A]",
    "bg-[#3F7A5A]",
    "bg-[#C8372D]",
    "bg-[#B07A4A]",
    "bg-[#7C6A4A]",
    "bg-[#A14E3F]",
    "bg-[#5B7C6A]",
];

const ChangeBadge: React.FC<{ row: CategoryBreakdownRow }> = ({ row }) => {
    if (row.changePercent === null) {
        if (row.previousAmount === 0 && row.amount > 0) {
            return (
                <span className="rounded-full bg-[#FDF3D7] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">
                    new
                </span>
            );
        }
        return null;
    }

    if (row.changePercent === 0) {
        return (
            <span className="text-[10px] font-medium text-[#A8A29E]">
                flat
            </span>
        );
    }

    const isUp = row.changePercent > 0;
    const Icon = isUp ? ArrowUpRight : ArrowDownRight;

    return (
        <span
            className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                isUp ? "text-[#C8372D]" : "text-[#1B5E3A]"
            }`}
        >
            <Icon className="h-3 w-3" />
            {isUp ? "+" : ""}
            {row.changePercent}%
        </span>
    );
};

export const CategoryBreakdownCard: React.FC<CategoryBreakdownCardProps> = ({
    rows,
    comparisonLabel,
}) => {
    const [expanded, setExpanded] = useState(false);
    const visibleRows = expanded ? rows : rows.slice(0, 6);
    const hasMore = rows.length > 6;

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                        <PieChart className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-sm font-semibold text-[#1C1917]">
                            Spending by Category
                        </h2>
                        <p className="text-[11px] text-[#78716C]">
                            {comparisonLabel
                                ? `Share of spend · change vs ${comparisonLabel}`
                                : "Where your money goes"}
                        </p>
                    </div>
                </div>
                {rows.length > 0 && (
                    <span className="rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2 py-0.5 text-[10.5px] font-semibold text-[#78716C]">
                        {rows.length} categories
                    </span>
                )}
            </div>

            {rows.length === 0 ? (
                <p className="mt-6 py-8 text-center text-xs text-[#78716C]">
                    No expenses recorded in this period.
                </p>
            ) : (
                <>
                    <ul className="mt-4 space-y-3.5">
                        {visibleRows.map((row, index) => {
                            const meta = CATEGORY_META[row.category];
                            const Icon = meta.icon;
                            const barColor =
                                BAR_COLORS[index % BAR_COLORS.length];

                            return (
                                <li key={row.category}>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span
                                                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${meta.iconBox}`}
                                            >
                                                <Icon className="h-3.5 w-3.5" />
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block truncate text-xs font-medium text-[#1C1917]">
                                                    {row.category}
                                                </span>
                                                <span className="block text-[10.5px] text-[#A8A29E]">
                                                    {row.count} txn
                                                    {row.count === 1 ? "" : "s"}{" "}
                                                    · avg{" "}
                                                    {formatSpacedINR(
                                                        row.average
                                                    )}
                                                </span>
                                            </span>
                                        </span>
                                        <span className="flex shrink-0 items-center gap-1.5">
                                            <span className="text-right">
                                                <span className="block text-xs font-semibold tabular-nums text-[#1C1917]">
                                                    {formatSpacedINR(
                                                        row.amount
                                                    )}
                                                </span>
                                                <span className="block text-[10.5px] text-[#78716C]">
                                                    {row.percent}% of spend
                                                </span>
                                            </span>
                                            <ChangeBadge row={row} />
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                        <div
                                            className={`h-full rounded-full ${barColor}`}
                                            style={{
                                                width: `${Math.max(
                                                    row.percent,
                                                    2
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {hasMore && (
                        <button
                            type="button"
                            onClick={() => setExpanded((prev) => !prev)}
                            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] py-2 text-[11px] font-semibold text-[#736E5E] transition hover:bg-[#F7F4EC]"
                        >
                            {expanded ? (
                                <>
                                    <ChevronUp className="h-3.5 w-3.5" />
                                    Show top 6
                                </>
                            ) : (
                                <>
                                    <ChevronDown className="h-3.5 w-3.5" />
                                    Show all {rows.length} categories
                                </>
                            )}
                        </button>
                    )}
                </>
            )}
        </section>
    );
};

export default CategoryBreakdownCard;
