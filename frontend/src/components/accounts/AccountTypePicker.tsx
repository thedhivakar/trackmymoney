import React from "react";
import {
    ACCOUNT_TYPES,
    ACCOUNT_TYPE_META,
    type AccountType,
} from "./accountsUtils";

export interface AccountTypePickerProps {
    value: AccountType;
    onChange: (type: AccountType) => void;
}

export const AccountTypePicker: React.FC<AccountTypePickerProps> = ({
    value,
    onChange,
}) => (
    <div
        role="radiogroup"
        aria-label="Account type"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
    >
        {ACCOUNT_TYPES.map((type) => {
            const meta = ACCOUNT_TYPE_META[type];
            const Icon = meta.icon;
            const selected = value === type;

            return (
                <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange(type)}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                        selected
                            ? "border-[#9A6B0A] bg-[#FDF9EE] shadow-[0_0_0_2px_rgba(154,107,10,0.12)]"
                            : "border-[#EAE5DA] bg-white hover:border-[#D9D2C4] hover:bg-[#FCFBF7]"
                    }`}
                >
                    <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${meta.iconBox}`}
                    >
                        <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span
                        className={`min-w-0 truncate text-[10.5px] font-semibold ${
                            selected ? "text-[#9A6B0A]" : "text-[#57534E]"
                        }`}
                    >
                        {meta.label}
                    </span>
                </button>
            );
        })}
    </div>
);

export default AccountTypePicker;
