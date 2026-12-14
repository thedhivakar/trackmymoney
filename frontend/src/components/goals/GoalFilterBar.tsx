import React from "react";
import { type GoalFilter } from "./goalsUtils";

export interface GoalFilterBarProps {
    value: GoalFilter;
    onChange: (filter: GoalFilter) => void;
    counts: Record<GoalFilter, number>;
    visibleCount: number;
    totalCount: number;
}

const FILTER_OPTIONS: Array<{ id: GoalFilter; label: string }> = [
    { id: "all", label: "All goals" },
    { id: "in-progress", label: "In progress" },
    { id: "achieved", label: "Achieved" },
];

export const GoalFilterBar: React.FC<GoalFilterBarProps> = ({
    value,
    onChange,
    counts,
    visibleCount,
    totalCount,
}) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
        <div
            role="tablist"
            aria-label="Filter goals"
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#EAE5DA] bg-white p-1 shadow-2xs"
        >
            {FILTER_OPTIONS.map((option) => {
                const active = value === option.id;

                return (
                    <button
                        key={option.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(option.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                            active
                                ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A] shadow-sm"
                                : "border border-transparent text-[#78716C] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                        }`}
                    >
                        {option.label}
                        <span
                            className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums ${
                                active
                                    ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                    : "bg-[#F1EDE4] text-[#9A6B0A]"
                            }`}
                        >
                            {counts[option.id]}
                        </span>
                    </button>
                );
            })}
        </div>

        <p className="text-[11px] text-[#A8A29E]">
            Showing{" "}
            <span className="font-semibold text-[#78716C]">
                {visibleCount}
            </span>{" "}
            of {totalCount} goal{totalCount === 1 ? "" : "s"}
        </p>
    </div>
);

export default GoalFilterBar;
