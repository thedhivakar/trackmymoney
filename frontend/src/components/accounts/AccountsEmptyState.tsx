import React from "react";
import { Landmark } from "lucide-react";

export const AccountsEmptyState: React.FC = () => (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#EAE5DA] bg-white p-8 text-center text-xs text-[#78716C]">
        <Landmark className="h-6 w-6 text-[#C8C2B6]" />
        <span>
            No accounts yet. Add one above, or record a transaction to see its
            account appear here automatically.
        </span>
    </div>
);

export default AccountsEmptyState;
