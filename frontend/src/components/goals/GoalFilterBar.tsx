import React from "react";
import { Toolbar } from "../ui/Toolbar";
import { type GoalFilter } from "./goalsUtils";

export interface GoalFilterBarProps {
    value: GoalFilter;
    onChange: (filter: GoalFilter) => void;
    counts: Record<GoalFilter, number>;
    visibleCount: number;
    totalCount: number;
}

const FILTER_OPTIONS: Array<{ id: GoalFilter; label: string }> = [
    { id: "all", label: "All" },
    { id: "in-progress", label: "In Progress" },
    { id: "achieved", label: "Complete" },
];

export const GoalFilterBar: React.FC<GoalFilterBarProps> = ({
    value,
    onChange,
    counts,
    visibleCount,
    totalCount,
}) => (
    <Toolbar
        left={
            <div className="no-scrollbar inline-flex w-full max-w-full items-center overflow-x-auto rounded-full border border-[#EAE5DA] bg-white p-1 text-xs sm:w-auto">
                {FILTER_OPTIONS.map((option) => {
                    const active = value === option.id;

                    return (
                        <button
                            key={option.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onChange(option.id)}
                            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                active
                                    ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                    : "text-[#78716C] hover:text-[#1C1917]"
                            }`}
                        >
                            <span>{option.label}</span>
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums ${
                                    active
                                        ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                        : "bg-[#F5F2EB] text-[#78716C]"
                                }`}
                            >
                                {counts[option.id]}
                            </span>
                        </button>
                    );
                })}
            </div>
        }
        right={
            <p className="text-[11px] text-[#A8A29E]">
                Showing{" "}
                <span className="font-semibold text-[#78716C]">
                    {visibleCount}
                </span>{" "}
                of {totalCount} goal{totalCount === 1 ? "" : "s"}
            </p>
        }
    />
);

export default GoalFilterBar;
