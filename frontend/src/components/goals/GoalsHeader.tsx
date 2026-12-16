import React from "react";
import { Plus } from "lucide-react";

export interface GoalsHeaderProps {
    onAdd: () => void;
}

export const GoalsHeader: React.FC<GoalsHeaderProps> = ({ onAdd }) => (
    <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                Goals
            </h1>
            <p className="mt-0.5 text-xs text-[#78716C]">
                Turn plans into milestones and watch your savings grow.
            </p>
        </div>

        <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-4 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(154,107,10,0.28)] transition hover:bg-[#855C09] active:scale-[0.99]"
        >
            <Plus className="h-3.5 w-3.5" />
            <span>New goal</span>
        </button>
    </div>
);

export default GoalsHeader;
