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
    visibleCount: number;
}

export const AccountFilterBar: React.FC<AccountFilterBarProps> = ({
    value,
    onChange,
    counts,
    totalCount,
    visibleCount,
}) => {
    const activeTypes = ACCOUNT_TYPES.filter((type) => counts[type] > 0);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div
                role="tablist"
                aria-label="Filter accounts by type"
                className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#EAE5DA] bg-white p-1 shadow-2xs"
            >
                <button
                    type="button"
                    role="tab"
                    aria-selected={value === "all"}
                    onClick={() => onChange("all")}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                        value === "all"
                            ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A] shadow-sm"
                            : "border border-transparent text-[#78716C] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                    }`}
                >
                    All accounts
                    <span
                        className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums ${
                            value === "all"
                                ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                : "bg-[#F1EDE4] text-[#9A6B0A]"
                        }`}
                    >
                        {totalCount}
                    </span>
                </button>

                {activeTypes.map((type) => {
                    const meta = ACCOUNT_TYPE_META[type];
                    const active = value === type;

                    return (
                        <button
                            key={type}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => onChange(type)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                                active
                                    ? "border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A] shadow-sm"
                                    : "border border-transparent text-[#78716C] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${meta.bar}`}
                            />
                            {meta.label}
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums ${
                                    active
                                        ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                        : "bg-[#F1EDE4] text-[#9A6B0A]"
                                }`}
                            >
                                {counts[type]}
                            </span>
                        </button>
                    );
                })}
            </div>

            <p className="text-[11px] text-[#A8A29E]">
                Showing{" "}
                <span className="font-semibold text-[#78716C]">
                    {visibleCount}
                </span>{" "}
                of {totalCount} account{totalCount === 1 ? "" : "s"}
            </p>
        </div>
    );
};

export default AccountFilterBar;
