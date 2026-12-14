import React, { useState } from "react";
import type { FormEvent } from "react";
import { Save, X } from "lucide-react";
import { AccountTypePicker } from "./AccountTypePicker";
import { type AccountDraft, type AccountType } from "./accountsUtils";

export interface AddAccountFormProps {
    onCreate: (draft: AccountDraft) => boolean;
    onCancel?: () => void;
}

const inputClasses =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] placeholder:text-[#A8A29E] outline-none transition focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60";

const labelClasses =
    "mb-1.5 block text-[10.5px] font-semibold uppercase tracking-wide text-[#A8A29E]";

export const AddAccountForm: React.FC<AddAccountFormProps> = ({
    onCreate,
    onCancel,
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
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="new-account-name" className={labelClasses}>
                    Account name
                </label>
                <input
                    id="new-account-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g., HDFC Savings"
                    className={inputClasses}
                    autoFocus
                />
            </div>

            <div>
                <span className={labelClasses}>Account type</span>
                <AccountTypePicker value={type} onChange={setType} />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="new-account-opening"
                        className={labelClasses}
                    >
                        Opening balance
                    </label>
                    <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                            ₹
                        </span>
                        <input
                            id="new-account-opening"
                            type="number"
                            step="1"
                            value={openingInput}
                            onChange={(event) =>
                                setOpeningInput(event.target.value)
                            }
                            placeholder="0"
                            className={`${inputClasses} pl-7`}
                        />
                    </div>
                    <p className="mt-1 text-[10px] leading-relaxed text-[#A8A29E]">
                        Use the balance this account starts with today.
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="new-account-institution"
                        className={labelClasses}
                    >
                        Bank / provider{" "}
                        <span className="normal-case tracking-normal text-[#C8C2B6]">
                            (optional)
                        </span>
                    </label>
                    <input
                        id="new-account-institution"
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
                    Save account
                </button>
            </div>
        </form>
    );
};

export default AddAccountForm;
