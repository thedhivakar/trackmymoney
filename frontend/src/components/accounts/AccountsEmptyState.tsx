import React from "react";
import { Landmark, Plus, Sparkles } from "lucide-react";

export interface AccountsEmptyStateProps {
    onAdd: () => void;
}

export const AccountsEmptyState: React.FC<AccountsEmptyStateProps> = ({
    onAdd,
}) => (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-[#D9D2C4] bg-white px-6 py-12 text-center sm:py-16">
        <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#E8EEF9] blur-3xl"
        />
        <div className="relative mx-auto flex max-w-sm flex-col items-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#E8EEF9] to-[#D5E2F6] text-[#2F5AA8] shadow-sm">
                <Landmark className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-[#1C1917]">
                Bring all your money into one view
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#78716C]">
                Add your bank, cash, wallet, card or investment accounts to see
                balances, activity and your true net worth.
            </p>
            <button
                type="button"
                onClick={onAdd}
                className="mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-5 text-xs font-semibold text-[#9A6B0A] shadow-sm transition hover:bg-[#FCEBBE] hover:shadow-md"
            >
                <Plus className="h-4 w-4 text-[#9A6B0A]" />
                Add your first account
            </button>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] text-[#A8A29E]">
                <Sparkles className="h-3.5 w-3.5 text-[#2F5AA8]" />
                Accounts also appear automatically when you record transactions.
            </span>
        </div>
    </div>
);

export default AccountsEmptyState;
