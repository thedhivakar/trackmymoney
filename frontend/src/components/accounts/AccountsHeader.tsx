import React from "react";
import { Landmark, Plus } from "lucide-react";

export interface AccountsHeaderProps {
    onAdd: () => void;
}

export const AccountsHeader: React.FC<AccountsHeaderProps> = ({ onAdd }) => (
    <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#E8EEF9] to-[#D5E2F6] text-[#2F5AA8] shadow-sm">
                <Landmark className="h-5 w-5" />
            </span>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Accounts
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Every bank, cash, wallet and card balance in one view.
                </p>
            </div>
        </div>

        <button
            type="button"
            onClick={onAdd}
            className="group inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-sm transition hover:bg-[#FCEBBE] hover:shadow-md"
        >
            <Plus className="h-4 w-4 text-[#9A6B0A] transition group-hover:scale-110" />
            <span>Add account</span>
        </button>
    </div>
);

export default AccountsHeader;
