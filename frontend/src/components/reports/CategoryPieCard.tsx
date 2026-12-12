import React, { useMemo } from "react";
import { ChartPie, Inbox } from "lucide-react";
import {
    type CategoryBreakdownRow,
    formatSpacedINR,
} from "./reportUtils";

export interface CategoryPieCardProps {
    categories: CategoryBreakdownRow[];
}

const PIE_COLORS = [
    "#9A6B0A",
    "#A3201A",
    "#0B4F3A",
    "#2F5AA8",
    "#6B46C1",
    "#B45309",
    "#0F766E",
    "#A16207",
    "#78716C",
    "#D9A441",
];

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const CategoryPieCard: React.FC<CategoryPieCardProps> = ({
    categories,
}) => {
    const total = useMemo(
        () => categories.reduce((sum, row) => sum + row.amount, 0),
        [categories]
    );

    const slices = useMemo(() => {
        const lengths = categories.map((row) =>
            total > 0 ? (row.amount / total) * CIRCUMFERENCE : 0
        );

        return categories.map((row, index) => {
            const startOffset = lengths
                .slice(0, index)
                .reduce((sum, length) => sum + length, 0);
            const gap = categories.length > 1 ? 2 : 0;
            const visible = Math.max(0, lengths[index] - gap);

            return {
                ...row,
                color: PIE_COLORS[index % PIE_COLORS.length],
                dashArray: `${visible} ${CIRCUMFERENCE - visible}`,
                dashOffset: -startOffset,
            };
        });
    }, [categories, total]);

    return (
        <section className="flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                    <ChartPie className="h-4 w-4" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Spending by Category
                    </h2>
                    <p className="text-[11px] text-[#78716C]">
                        Where your money went this period
                    </p>
                </div>
            </div>

            {categories.length === 0 || total <= 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-xs text-[#78716C]">
                    <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                    <span>No spending to chart for this period.</span>
                </div>
            ) : (
                <>
                    <div className="relative mx-auto mt-5 h-40 w-40 shrink-0">
                        <svg
                            viewBox="0 0 120 120"
                            className="h-full w-full -rotate-90"
                            role="img"
                            aria-label="Spending by category pie chart"
                        >
                            <circle
                                cx="60"
                                cy="60"
                                r={RADIUS}
                                fill="none"
                                stroke="#F4F1EA"
                                strokeWidth="16"
                            />
                            {slices.map((slice) => (
                                <circle
                                    key={slice.category}
                                    cx="60"
                                    cy="60"
                                    r={RADIUS}
                                    fill="none"
                                    stroke={slice.color}
                                    strokeWidth="16"
                                    strokeDasharray={slice.dashArray}
                                    strokeDashoffset={slice.dashOffset}
                                    strokeLinecap="butt"
                                >
                                    <title>
                                        {`${slice.category}: ${formatSpacedINR(
                                            slice.amount
                                        )} (${slice.percent}%)`}
                                    </title>
                                </circle>
                            ))}
                        </svg>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-[10px] uppercase tracking-wide text-[#A8A29E]">
                                Total spend
                            </span>
                            <span className="mt-0.5 text-sm font-bold tabular-nums text-[#1C1917]">
                                {formatSpacedINR(total)}
                            </span>
                        </div>
                    </div>

                    <ul className="mt-5 max-h-52 space-y-2 overflow-y-auto pr-0.5">
                        {slices.map((slice) => (
                            <li
                                key={slice.category}
                                className="flex items-center justify-between gap-2 text-[11.5px]"
                            >
                                <span className="flex min-w-0 items-center gap-2">
                                    <span
                                        className="h-2 w-2 shrink-0 rounded-full"
                                        style={{ backgroundColor: slice.color }}
                                    />
                                    <span className="truncate font-medium text-[#44403C]">
                                        {slice.category}
                                    </span>
                                </span>
                                <span className="flex shrink-0 items-center gap-2 tabular-nums">
                                    <span className="font-semibold text-[#1C1917]">
                                        {formatSpacedINR(slice.amount)}
                                    </span>
                                    <span className="w-9 text-right text-[#78716C]">
                                        {slice.percent}%
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
};

export default CategoryPieCard;
