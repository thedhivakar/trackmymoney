import React from "react";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Pencil,
    Trash2,
} from "lucide-react";
import { AccountEditForm } from "./AccountEditForm";
import {
    ACCOUNT_TYPE_META,
    type AccountDraft,
    type AccountSummary,
    formatAccountActivity,
    formatSpacedINR,
} from "./accountsUtils";

export interface AccountCardProps {
    account: AccountSummary;
    isEditing: boolean;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: (draft: AccountDraft) => boolean;
    onRemove: () => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
    account,
    isEditing,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onRemove,
}) => {
    const meta = ACCOUNT_TYPE_META[account.type];
    const AccountIcon = meta.icon;
    const linked = account.transactionCount > 0;

    return (
        <div className="space-y-4 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            {isEditing ? (
                <>
                    <div className="flex items-center gap-2.5">
                        <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                        >
                            <AccountIcon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-semibold text-[#1C1917]">
                                {account.name}
                            </h2>
                            <p className="text-[11px] text-[#78716C]">
                                Edit account details
                            </p>
                        </div>
                    </div>
                    <AccountEditForm
                        account={account}
                        onCancel={onCancelEdit}
                        onSubmit={onSaveEdit}
                    />
                </>
            ) : (
                <>
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                            <span
                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                            >
                                <AccountIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="truncate text-sm font-semibold text-[#1C1917]">
                                    {account.name}
                                </h2>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badge}`}
                                    >
                                        {meta.label}
                                    </span>
                                    {account.institution && (
                                        <span className="truncate text-[10.5px] text-[#78716C]">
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
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={onStartEdit}
                                aria-label={`Edit ${account.name}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                            >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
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
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#C8372D] transition hover:bg-[#FCEAEA] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Trash2 className="h-3 w-3" />
                                <span>Remove</span>
                            </button>
                        </div>
                    </div>

                    <div className="rounded-xl border border-[#EFECE4] bg-[#FAF8F3] px-4 py-3">
                        <span className="block text-[10.5px] text-[#78716C]">
                            Current balance
                        </span>
                        <span
                            className={`mt-0.5 block text-lg font-bold tabular-nums ${
                                account.balance < 0
                                    ? "text-[#C8372D]"
                                    : "text-[#1C1917]"
                            }`}
                        >
                            {account.balance < 0 ? "-" : ""}
                            {formatSpacedINR(Math.abs(account.balance))}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-[#A8A29E]">
                            Opening {formatSpacedINR(account.openingBalance)}
                        </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-[#FCFBF7] px-2 py-1.5">
                            <span className="flex items-center justify-center gap-1 text-[9.5px] font-medium text-[#78716C]">
                                <ArrowDownLeft className="h-2.5 w-2.5 text-[#1B5E3A]" />
                                In
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] font-semibold tabular-nums text-[#1B5E3A]">
                                {formatSpacedINR(account.totalIn)}
                            </span>
                        </div>
                        <div className="rounded-lg bg-[#FCFBF7] px-2 py-1.5">
                            <span className="flex items-center justify-center gap-1 text-[9.5px] font-medium text-[#78716C]">
                                <ArrowUpRight className="h-2.5 w-2.5 text-[#C8372D]" />
                                Out
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] font-semibold tabular-nums text-[#C8372D]">
                                {formatSpacedINR(account.totalOut)}
                            </span>
                        </div>
                        <div className="rounded-lg bg-[#FCFBF7] px-2 py-1.5">
                            <span className="block text-[9.5px] font-medium text-[#78716C]">
                                Txns
                            </span>
                            <span className="mt-0.5 block text-[11px] font-semibold tabular-nums text-[#1C1917]">
                                {account.transactionCount}
                            </span>
                        </div>
                    </div>

                    <p className="text-[10.5px] text-[#A8A29E]">
                        Last activity: {formatAccountActivity(account.lastActivity)}
                    </p>
                </>
            )}
        </div>
    );
};

export default AccountCard;
