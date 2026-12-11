import React from "react";
import { Target } from "lucide-react";

export const GoalsEmptyState: React.FC = () => (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center text-xs text-[#78716C]">
        <Target className="h-6 w-6 text-[#C8C2B6]" />
        <span>
            No goals yet. Click &ldquo;Add Goal&rdquo; above to create one.
        </span>
    </div>
);

export default GoalsEmptyState;
