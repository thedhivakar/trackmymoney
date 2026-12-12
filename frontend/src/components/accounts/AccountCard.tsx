import React from "react";
import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import {
    ACCOUNT_TYPE_META,
    type AccountSummary,
    formatAccountActivity,
    formatSpacedINR,
} from "./accountsUtils";

export interface AccountCardProps {
    account: AccountSummary;
    onStartEdit: () => void;
    onRemove: () => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
    account,
    onStartEdit,
    onRemove,
}) => {
    const meta = ACCOUNT_TYPE_META[account.type];
    const AccountIcon = meta.icon;
    const linked = account.transactionCount > 0;

    return (
        <article className="relative flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs transition hover:border-[#D9D2C4] hover:shadow-md sm:p-5">
            <div className="absolute top-3 right-3 flex items-center gap-1">
                <button
                    type="button"
                    onClick={onStartEdit}
                    aria-label={`Edit ${account.name}`}
                    title={`Edit ${account.name}`}
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                >
                    <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    disabled={linked}
                    onClick={onRemove}
                    aria-label={`Remove ${account.name}`}
                    title={
                        linked
                            ? "Accounts with transactions cannot be removed"
                            : `Remove ${account.name}`
                    }
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#A3201A] transition hover:bg-[#FBEAE8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                </button>
            </div>

            <div className="flex flex-col items-center px-6 text-center">
                <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${meta.iconBox}`}
                >
                    <AccountIcon className="h-5 w-5" />
                </span>
                <h2 className="mt-3 w-full truncate text-sm font-semibold text-[#1C1917]">
                    {account.name}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
                    <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badge}`}
                    >
                        {meta.label}
                    </span>
                    {account.institution && (
                        <span className="max-w-[12rem] truncate text-[10.5px] text-[#78716C]">
                            {account.institution}
                        </span>
                    )}
                    {account.manual && (
                        <span className="rounded-full bg-[#F5F2EB] px-2 py-0.5 text-[10px] font-medium text-[#78716C]">
                            Manual
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#EFECE4] bg-[#FAF8F3] px-4 py-3 text-center">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                    Current balance
                </span>
                <span
                    className={`mt-1 block text-xl font-bold tabular-nums ${
                        account.balance < 0
                            ? "text-[#A3201A]"
                            : "text-[#1C1917]"
                    }`}
                >
                    {account.balance < 0 ? "-" : ""}
                    {formatSpacedINR(Math.abs(account.balance))}
                </span>
                <span className="mt-0.5 block text-[10.5px] text-[#A8A29E]">
                    Opening {formatSpacedINR(account.openingBalance)}
                </span>
            </div>

            <div className="mt-3 grid grid-cols-3 divide-x divide-[#EFECE4] rounded-xl border border-[#EFECE4] bg-white text-center">
                <div className="min-w-0 px-1.5 py-2">
                    <span className="flex items-center justify-center gap-1 text-[9.5px] font-medium text-[#78716C]">
                        <ArrowDownLeft className="h-2.5 w-2.5 text-[#0B4F3A]" />
                        In
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] font-semibold tabular-nums text-[#0B4F3A] sm:text-[11px]">
                        {formatSpacedINR(account.totalIn)}
                    </span>
                </div>
                <div className="min-w-0 px-1.5 py-2">
                    <span className="flex items-center justify-center gap-1 text-[9.5px] font-medium text-[#78716C]">
                        <ArrowUpRight className="h-2.5 w-2.5 text-[#A3201A]" />
                        Out
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] font-semibold tabular-nums text-[#A3201A] sm:text-[11px]">
                        {formatSpacedINR(account.totalOut)}
                    </span>
                </div>
                <div className="min-w-0 px-1.5 py-2">
                    <span className="block text-[9.5px] font-medium text-[#78716C]">
                        Txns
                    </span>
                    <span className="mt-0.5 block text-[10.5px] font-semibold tabular-nums text-[#1C1917] sm:text-[11px]">
                        {account.transactionCount}
                    </span>
                </div>
            </div>

            <p className="mt-3 text-center text-[10.5px] text-[#A8A29E]">
                Last activity: {formatAccountActivity(account.lastActivity)}
            </p>
        </article>
    );
};

export default AccountCard;
