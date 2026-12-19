import React, { useState } from "react";
import { Plus } from "lucide-react";

export interface GoalContributionFormProps {
    onContribute: (amount: number) => boolean;
    compact?: boolean;
}

const QUICK_AMOUNTS = [500, 1000, 5000];

export const GoalContributionForm: React.FC<GoalContributionFormProps> = ({
    onContribute,
    compact = false,
}) => {
    const [amount, setAmount] = useState("");
    const parsedAmount = Number(amount);
    const canSave = Number.isFinite(parsedAmount) && parsedAmount > 0;

    const handleSave = () => {
        if (!canSave) return;
        if (onContribute(parsedAmount)) {
            setAmount("");
        }
    };

    if (compact) {
        return (
            <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                    <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                        ₹
                    </span>
                    <input
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault();
                                handleSave();
                            }
                        }}
                        placeholder="Amount"
                        aria-label="Contribution amount"
                        autoFocus
                        className="h-8 w-full rounded-lg border border-[#EAE5DA] bg-white pr-2 pl-6 text-xs text-[#1C1917] outline-none transition placeholder:text-[#A8A29E] focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60"
                    />
                </div>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#9A6B0A] px-2.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#825806] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-2.5">
            <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] font-semibold text-[#A8A29E]">
                        ₹
                    </span>
                    <input
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault();
                                handleSave();
                            }
                        }}
                        placeholder="Enter amount"
                        aria-label="Contribution amount"
                        autoFocus
                        className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-2.5 pl-7 text-xs text-[#1C1917] outline-none transition placeholder:text-[#A8A29E] focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60"
                    />
                </div>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#9A6B0A] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#825806] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[9.5px] font-semibold uppercase tracking-wide text-[#A8A29E]">
                    Quick add
                </span>
                {QUICK_AMOUNTS.map((value) => (
                    <button
                        key={value}
                        type="button"
                        onClick={() => setAmount(String(value))}
                        className="cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#78716C] transition hover:border-[#F4E3B2] hover:bg-[#FDF3D7] hover:text-[#9A6B0A]"
                    >
                        +₹{value.toLocaleString("en-IN")}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default GoalContributionForm;
