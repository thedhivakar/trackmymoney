import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save } from "lucide-react";
import {
    ACCOUNT_INPUT_CLASSES,
    ACCOUNT_TYPES,
    ACCOUNT_TYPE_META,
    type AccountDraft,
    type AccountType,
} from "./accountsUtils";

export interface AddAccountFormProps {
    onCreate: (draft: AccountDraft) => boolean;
}

export const AddAccountForm: React.FC<AddAccountFormProps> = ({
    onCreate,
}) => {
    const [name, setName] = useState("");
    const [type, setType] = useState<AccountType>("bank");
    const [institution, setInstitution] = useState("");
    const [openingInput, setOpeningInput] = useState("");

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const created = onCreate({
            name,
            type,
            institution,
            openingBalance: Number(openingInput || 0),
        });

        if (created) {
            setName("");
            setType("bank");
            setInstitution("");
            setOpeningInput("");
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
        >
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Account name (e.g., HDFC Savings)"
                aria-label="Account name"
                className={ACCOUNT_INPUT_CLASSES}
            />
            <select
                value={type}
                onChange={(e) => setType(e.target.value as AccountType)}
                aria-label="Account type"
                className={`${ACCOUNT_INPUT_CLASSES} cursor-pointer`}
            >
                {ACCOUNT_TYPES.map((item) => (
                    <option key={item} value={item}>
                        {ACCOUNT_TYPE_META[item].label}
                    </option>
                ))}
            </select>
            <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Bank / provider (optional)"
                aria-label="Bank or provider"
                className={ACCOUNT_INPUT_CLASSES}
            />
            <input
                type="number"
                step="1"
                value={openingInput}
                onChange={(e) => setOpeningInput(e.target.value)}
                placeholder="Opening balance (₹)"
                aria-label="Opening balance"
                className={ACCOUNT_INPUT_CLASSES}
            />
            <button
                type="submit"
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
            >
                <Save className="h-3.5 w-3.5" />
                <span>Save Account</span>
            </button>
        </form>
    );
};

export default AddAccountForm;
