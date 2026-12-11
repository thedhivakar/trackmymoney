import React from "react";
import {
    ACCOUNT_TYPE_META,
    type AccountTypeSummary,
    formatSpacedINR,
} from "./accountsUtils";

export interface AccountsBreakdownProps {
    items: AccountTypeSummary[];
}

export const AccountsBreakdown: React.FC<AccountsBreakdownProps> = ({
    items,
}) => {
    if (items.length === 0) return null;

    const maxBalance = Math.max(
        1,
        ...items.map((item) => Math.abs(item.balance))
    );

    return (
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="mb-3">
                <h2 className="text-sm font-semibold text-[#1C1917]">
                    Balance by account type
                </h2>
                <p className="mt-0.5 text-[11.5px] text-[#78716C]">
                    How your money is distributed across account types.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => {
                    const meta = ACCOUNT_TYPE_META[item.type];
                    const Icon = meta.icon;
                    const width = Math.round(
                        (Math.abs(item.balance) / maxBalance) * 100
                    );

                    return (
                        <div
                            key={item.type}
                            className="rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-3 py-2.5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span
                                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${meta.iconBox}`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-[11.5px] font-semibold text-[#1C1917]">
                                            {meta.label}
                                        </p>
                                        <p className="text-[10.5px] text-[#78716C]">
                                            {item.count} account
                                            {item.count === 1 ? "" : "s"}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`shrink-0 text-[11.5px] font-semibold tabular-nums ${
                                        item.balance < 0
                                            ? "text-[#C8372D]"
                                            : "text-[#1C1917]"
                                    }`}
                                >
                                    {item.balance < 0 ? "-" : ""}
                                    {formatSpacedINR(Math.abs(item.balance))}
                                </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                                <div
                                    className={`h-full rounded-full ${
                                        item.balance < 0
                                            ? "bg-[#C8372D]"
                                            : "bg-[#9A6B0A]"
                                    }`}
                                    style={{ width: `${Math.max(4, width)}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AccountsBreakdown;
