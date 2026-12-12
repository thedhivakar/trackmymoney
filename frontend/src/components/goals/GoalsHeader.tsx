import React from "react";
import { Plus } from "lucide-react";

export interface GoalsHeaderProps {
    onAdd: () => void;
}

export const GoalsHeader: React.FC<GoalsHeaderProps> = ({ onAdd }) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Goals
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Track saving milestones and target progress
                </p>
            </div>
        </div>

        <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
        >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Goal</span>
        </button>
    </div>
);

export default GoalsHeader;
