import React from "react";
import { Landmark, Plus, X } from "lucide-react";

export interface AccountsHeaderProps {
    adding: boolean;
    onToggleAdd: () => void;
}

export const AccountsHeader: React.FC<AccountsHeaderProps> = ({
    adding,
    onToggleAdd,
}) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]">
                <Landmark className="h-5 w-5" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Accounts
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    See every bank, cash and wallet balance in one place.
                </p>
            </div>
        </div>

        <button
            type="button"
            onClick={onToggleAdd}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
        >
            {adding ? (
                <X className="h-3.5 w-3.5" />
            ) : (
                <Plus className="h-3.5 w-3.5" />
            )}
            <span>{adding ? "Cancel" : "Add Account"}</span>
        </button>
    </div>
);

export default AccountsHeader;
