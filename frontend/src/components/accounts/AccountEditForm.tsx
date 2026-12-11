import React, { useState } from "react";
import type { FormEvent } from "react";
import { Check, Lock, X } from "lucide-react";
import {
    ACCOUNT_INPUT_CLASSES,
    ACCOUNT_TYPES,
    ACCOUNT_TYPE_META,
    type AccountDraft,
    type AccountSummary,
    type AccountType,
} from "./accountsUtils";

export interface AccountEditFormProps {
    account: AccountSummary;
    onCancel: () => void;
    onSubmit: (draft: AccountDraft) => boolean;
}

export const AccountEditForm: React.FC<AccountEditFormProps> = ({
    account,
    onCancel,
    onSubmit,
}) => {
    const [name, setName] = useState(account.name);
    const [type, setType] = useState<AccountType>(account.type);
    const [institution, setInstitution] = useState(account.institution ?? "");
    const [openingInput, setOpeningInput] = useState(
        String(account.openingBalance)
    );

    const nameLocked = account.transactionCount > 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit({
            name,
            type,
            institution,
            openingBalance: Number(openingInput || 0),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="relative">
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={nameLocked}
                        placeholder="Account name"
                        aria-label="Edit account name"
                        className={`${ACCOUNT_INPUT_CLASSES} w-full pr-8 disabled:cursor-not-allowed disabled:opacity-70`}
                    />
                    {nameLocked && (
                        <Lock className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
                    )}
                </div>
                <select
                    value={type}
                    onChange={(e) => setType(e.target.value as AccountType)}
                    aria-label="Edit account type"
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
                    aria-label="Edit bank or provider"
                    className={ACCOUNT_INPUT_CLASSES}
                />
                <input
                    type="number"
                    step="1"
                    value={openingInput}
                    onChange={(e) => setOpeningInput(e.target.value)}
                    placeholder="Opening balance (₹)"
                    aria-label="Edit opening balance"
                    className={ACCOUNT_INPUT_CLASSES}
                />
            </div>

            {nameLocked && (
                <p className="text-[10.5px] text-[#A8A29E]">
                    This account is linked to transactions, so its name stays
                    fixed to keep balances accurate.
                </p>
            )}

            <div className="flex items-center justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
                >
                    <X className="h-3 w-3" />
                    <span>Cancel</span>
                </button>
                <button
                    type="submit"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                >
                    <Check className="h-3 w-3" />
                    <span>Update</span>
                </button>
            </div>
        </form>
    );
};

export default AccountEditForm;
