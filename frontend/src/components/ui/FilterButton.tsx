import React from "react";
import { Filter } from "lucide-react";

export interface FilterButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    activeCount?: number;
    label?: string;
}

export const FilterButton: React.FC<FilterButtonProps> = ({
    activeCount = 0,
    label = "Filter",
    className = "",
    type = "button",
    ...props
}) => (
    <button
        type={type}
        {...props}
        className={`inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7] sm:w-auto ${className}`.trim()}
    >
        <Filter className="h-3.5 w-3.5 text-[#78716C]" />
        <span>{label}</span>
        {activeCount > 0 && (
            <span className="rounded-full bg-[#FDF3D7] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">
                {activeCount}
            </span>
        )}
    </button>
);

export default FilterButton;
