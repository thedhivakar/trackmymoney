import React from "react";
import { Plus, Sparkles, Target } from "lucide-react";

export interface GoalsEmptyStateProps {
    onAdd: () => void;
}

export const GoalsEmptyState: React.FC<GoalsEmptyStateProps> = ({ onAdd }) => (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-[#D9D2C4] bg-white px-6 py-12 text-center sm:py-16">
        <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#FDF3D7] blur-3xl"
        />
        <div className="relative mx-auto flex max-w-sm flex-col items-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#FDF3D7] to-[#F6E4AE] text-[#9A6B0A] shadow-sm">
                <Target className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#1C1917]">
                Start your first savings goal
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#78716C]">
                Set a target, add what you have already saved, and track every
                contribution until you reach it.
            </p>
            <button
                type="button"
                onClick={onAdd}
                className="mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-5 text-xs font-semibold text-[#9A6B0A] shadow-sm transition hover:bg-[#FCEBBE] hover:shadow-md"
            >
                <Plus className="h-4 w-4 text-[#9A6B0A]" />
                Create a goal
            </button>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] text-[#A8A29E]">
                <Sparkles className="h-3.5 w-3.5 text-[#C08A0B]" />
                Small steps add up. Start with any amount.
            </span>
        </div>
    </div>
);

export default GoalsEmptyState;
