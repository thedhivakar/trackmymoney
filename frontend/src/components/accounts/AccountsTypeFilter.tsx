import React from "react";
import {
    ACCOUNT_TYPES,
    ACCOUNT_TYPE_META,
    type AccountType,
} from "./accountsUtils";

export interface AccountsTypeFilterProps {
    active: AccountType | "all";
    total: number;
    counts: Record<AccountType, number>;
    onChange: (value: AccountType | "all") => void;
}

export const AccountsTypeFilter: React.FC<AccountsTypeFilterProps> = ({
    active,
    total,
    counts,
    onChange,
}) => {
    const items: { id: AccountType | "all"; label: string; count: number }[] = [
        { id: "all", label: "All", count: total },
        ...ACCOUNT_TYPES.map((type) => ({
            id: type,
            label: ACCOUNT_TYPE_META[type].label,
            count: counts[type],
        })),
    ];

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {items.map((item) => {
                const isActive = active === item.id;
                return (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onChange(item.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition ${
                            isActive
                                ? "border-[#F4E3B2] bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                : "border-[#EAE5DA] bg-white text-[#78716C] hover:text-[#1C1917]"
                        }`}
                    >
                        <span>{item.label}</span>
                        <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                                isActive
                                    ? "bg-[#FCEBBE] text-[#9A6B0A]"
                                    : "bg-[#F5F2EB] text-[#78716C]"
                            }`}
                        >
                            {item.count}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};

export default AccountsTypeFilter;
