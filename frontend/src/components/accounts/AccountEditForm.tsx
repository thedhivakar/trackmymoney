import React, { useState } from "react";
import type { FormEvent } from "react";
import { Lock, Save, X } from "lucide-react";
import {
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

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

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
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor="edit-account-name" className={labelClasses}>
                        Account name
                    </label>
                    <div className="relative">
                        <input
                            id="edit-account-name"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            disabled={nameLocked}
                            placeholder="Account name"
                            className={`${inputClasses} pr-9 disabled:cursor-not-allowed disabled:bg-[#FCFBF7] disabled:opacity-70`}
                        />
                        {nameLocked && (
                            <Lock className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
                        )}
                    </div>
                </div>

                <div>
                    <label htmlFor="edit-account-type" className={labelClasses}>
                        Account type
                    </label>
                    <select
                        id="edit-account-type"
                        value={type}
                        onChange={(event) =>
                            setType(event.target.value as AccountType)
                        }
                        className={`${inputClasses} cursor-pointer`}
                    >
                        {ACCOUNT_TYPES.map((item) => (
                            <option key={item} value={item}>
                                {ACCOUNT_TYPE_META[item].label}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="edit-account-opening"
                        className={labelClasses}
                    >
                        Opening balance (₹)
                    </label>
                    <input
                        id="edit-account-opening"
                        type="number"
                        step="1"
                        value={openingInput}
                        onChange={(event) =>
                            setOpeningInput(event.target.value)
                        }
                        placeholder="0"
                        className={inputClasses}
                    />
                </div>

                <div className="sm:col-span-2">
                    <label
                        htmlFor="edit-account-institution"
                        className={labelClasses}
                    >
                        Bank / provider{" "}
                        <span className="normal-case tracking-normal text-[#C8C2B6]">
                            (optional)
                        </span>
                    </label>
                    <input
                        id="edit-account-institution"
                        type="text"
                        value={institution}
                        onChange={(event) =>
                            setInstitution(event.target.value)
                        }
                        placeholder="e.g., HDFC Bank"
                        className={inputClasses}
                    />
                </div>
            </div>

            {nameLocked && (
                <p className="rounded-xl border border-[#F4E3B2] bg-[#FDF3D7] px-3 py-2 text-[10.5px] leading-relaxed text-[#9A6B0A]">
                    This account is linked to transactions, so its name stays
                    fixed to keep balances accurate.
                </p>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-[#EFECE4] pt-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-4 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                </button>
                <button
                    type="submit"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#825806]"
                >
                    <Save className="h-3.5 w-3.5" />
                    Save changes
                </button>
            </div>
        </form>
    );
};

export default AccountEditForm;
