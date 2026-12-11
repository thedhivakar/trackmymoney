import React from "react";
import { CheckCircle2, Circle, Sparkles } from "lucide-react";
import type { Transaction } from "../../types/finance";

export interface DetailsCompletenessProps {
    transaction: Transaction;
    hasReceipt: boolean;
}

export const DetailsCompleteness: React.FC<DetailsCompletenessProps> = ({
    transaction,
    hasReceipt,
}) => {
    const checks = [
        { label: "Payment mode", done: Boolean(transaction.paymentMode?.trim()) },
        { label: "Reference number", done: Boolean(transaction.referenceId?.trim()) },
        { label: "Location", done: Boolean(transaction.location?.trim()) },
        { label: "Tags", done: Boolean(transaction.tags?.length) },
        { label: "Notes", done: Boolean(transaction.notes?.trim()) },
        { label: "Receipt attached", done: hasReceipt },
    ];

    const completed = checks.filter((check) => check.done).length;
    const percentage = Math.round((completed / checks.length) * 100);

    return (
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-[0_1px_2px_rgba(28,25,23,0.02)]">
            <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                    <Sparkles className="h-3.5 w-3.5 text-[#9A6B0A]" />
                    Record completeness
                </h3>
                <span className="text-[11px] font-semibold tabular-nums text-[#9A6B0A]">
                    {percentage}%
                </span>
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F3F1EC]">
                <div
                    className="h-full rounded-full bg-[#9A6B0A] transition-all"
                    style={{ width: `${percentage}%` }}
                />
            </div>

            <ul className="mt-3 space-y-1.5">
                {checks.map((check) => (
                    <li
                        key={check.label}
                        className="flex items-center gap-1.5 text-[11.5px]"
                    >
                        {check.done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1B5E3A]" />
                        ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-[#C8C2B6]" />
                        )}
                        <span
                            className={
                                check.done
                                    ? "text-stone-700"
                                    : "text-[#A8A29E]"
                            }
                        >
                            {check.label}
                        </span>
                    </li>
                ))}
            </ul>

            <p className="mt-3 text-[10.5px] leading-relaxed text-[#A8A29E]">
                {percentage === 100
                    ? "This record is fully documented. Nice work!"
                    : "Complete the missing items to make this transaction easier to find later."}
            </p>
        </div>
    );
};

export default DetailsCompleteness;
