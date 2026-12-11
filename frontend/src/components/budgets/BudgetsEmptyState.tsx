import React from "react";
import { Wallet } from "lucide-react";

export const BudgetsEmptyState: React.FC = () => (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center text-xs text-[#78716C]">
        <Wallet className="h-6 w-6 text-[#C8C2B6]" />
        <span>
            No budgets yet. Click &ldquo;Add Budget&rdquo; above to set your
            first monthly limit.
        </span>
    </div>
);

export default BudgetsEmptyState;
