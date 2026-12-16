import React from "react";
import {
    ACCOUNT_TYPE_META,
    ACCOUNT_TYPES,
    type AccountType,
} from "./accountsUtils";

export type AccountTypeFilter = "all" | AccountType;

export interface AccountFilterBarProps {
    value: AccountTypeFilter;
    onChange: (filter: AccountTypeFilter) => void;
    counts: Record<AccountType, number>;
    totalCount: number;
}

export const AccountFilterBar: React.FC<AccountFilterBarProps> = ({
    value,
    onChange,
    counts,
    totalCount,
}) => {
    const activeTypes = ACCOUNT_TYPES.filter((type) => counts[type] > 0);

    return (
        <div
            role="tablist"
            aria-label="Filter accounts by type"
            className="no-scrollbar inline-flex w-full max-w-full items-center overflow-x-auto rounded-full border border-[#EAE5DA] bg-white p-1 text-xs sm:w-auto"
        >
            <button
                type="button"
                role="tab"
                aria-selected={value === "all"}
                onClick={() => onChange("all")}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    value === "all"
                        ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                        : "text-[#78716C] hover:text-[#1C1917]"
                }`}
            >
                <span>All</span>
                <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums ${
                        value === "all"
                            ? "bg-[#FCEBBE] text-[#9A6B0A]"
                            : "bg-[#F5F2EB] text-[#78716C]"
                    }`}
                >
                    {totalCount}
                </span>
            </button>

            {activeTypes.map((type) => {
                const meta = ACCOUNT_TYPE_META[type];
                const active = value === type;
                // Keep the requested labels (Bank, Cash, UPI/Wallet) while preserving
                // existing account type values.
                const label =
                    type === "wallet" ? "UPI/Wallet" : meta.label;

                return (
                    <button
                        key={type}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(type)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                            active
                                ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                : "text-[#78716C] hover:text-[#1C1917]"
                        }`}
                    >
                        <span>{label}</span>
                        <span
                            className={`rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums ${
                                active
                                    ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                    : "bg-[#F5F2EB] text-[#78716C]"
                            }`}
                        >
                            {counts[type]}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};

export default AccountFilterBar;
