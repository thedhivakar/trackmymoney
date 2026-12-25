import React from "react";
import {
    ChartNoAxesColumnDecreasing,
    ChartNoAxesColumnIncreasing,
    Clock3,
    Pencil,
    Trash2,
} from "lucide-react";
import {
    ACCOUNT_TYPE_META,
    type AccountSummary,
    formatAccountActivity,
    formatAmount,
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
    const negative = account.balance < 0;

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D9D2C4] hover:shadow-lg">
            <div aria-hidden="true" className={`h-1 w-full ${meta.bar}`} />

            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-3">
                        <span
                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                        >
                            <AccountIcon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <h2 className="truncate text-sm font-semibold text-[#1C1917]">
                                {account.name}
                            </h2>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span
                                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${meta.badge}`}
                                >
                                    {meta.label}
                                </span>
                                {account.institution && (
                                    <span className="max-w-[10rem] truncate text-[10px] text-[#78716C]">
                                        {account.institution}
                                    </span>
                                )}
                                {account.manual && (
                                    <span className="rounded-full bg-[#F5F2EB] px-2 py-0.5 text-[9.5px] font-medium text-[#78716C]">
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
                </div>

                <div className="mt-4 rounded-2xl border border-[#EFECE4] bg-[#FCFBF7] px-4 py-3.5">
                    <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                                Current balance
                            </span>
                            <p
                                className={`mt-0.5 truncate text-xl font-bold tabular-nums ${
                                    negative ? "text-[#A3201A]" : "text-[#1C1917]"
                                }`}
                            >
                                {negative ? "-" : ""}
                                {formatAmount(account.balance)}
                            </p>
                        </div>
                        <span className="shrink-0 pb-0.5 text-[10px] text-[#A8A29E]">
                            Opening{" "}
                            {account.openingBalance < 0 ? "-" : ""}
                            {formatAmount(account.openingBalance)}
                        </span>
                    </div>
                </div>

                <div className="mt-3 grid grid-cols-3 divide-x divide-[#EFECE4] rounded-xl border border-[#EFECE4] bg-white text-center">
                    <div className="min-w-0 px-1.5 py-2">
                        <span className="flex items-center justify-center gap-1 text-[9px] font-medium text-[#78716C]">
                            <ChartNoAxesColumnIncreasing className="h-2.5 w-2.5 text-[#0B4F3A]" />
                            In
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] font-semibold tabular-nums text-[#0B4F3A] sm:text-[11px]">
                            {formatAmount(account.totalIn)}
                        </span>
                    </div>
                    <div className="min-w-0 px-1.5 py-2">
                        <span className="flex items-center justify-center gap-1 text-[9px] font-medium text-[#78716C]">
                            <ChartNoAxesColumnDecreasing className="h-2.5 w-2.5 text-[#A3201A]" />
                            Out
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] font-semibold tabular-nums text-[#A3201A] sm:text-[11px]">
                            {formatAmount(account.totalOut)}
                        </span>
                    </div>
                    <div className="min-w-0 px-1.5 py-2">
                        <span className="block text-[9px] font-medium text-[#78716C]">
                            Transactions
                        </span>
                        <span className="mt-0.5 block text-[10.5px] font-semibold tabular-nums text-[#1C1917] sm:text-[11px]">
                            {account.transactionCount}
                        </span>
                    </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F1EDE4] pt-3 text-[10px] text-[#A8A29E]">
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Clock3 className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                            Last activity:{" "}
                            {formatAccountActivity(account.lastActivity)}
                        </span>
                    </span>
                    {linked && (
                        <span className="shrink-0 rounded-full bg-[#F5F2EB] px-2 py-0.5 text-[9px] font-semibold text-[#78716C]">
                            Linked
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
};

export default AccountCard;
