import React from "react";
import { CreditCard, Hash, MapPin, Tags } from "lucide-react";
import type { Transaction } from "../../types/finance";
import { getQuickFacts } from "./transactionDetailsUtils";

export interface DetailsQuickFactsProps {
    transaction: Transaction;
}

const FACT_ICONS = [CreditCard, Hash, MapPin];

export const DetailsQuickFacts: React.FC<DetailsQuickFactsProps> = ({
    transaction,
}) => {
    const facts = getQuickFacts(transaction);
    const tags = transaction.tags ?? [];

    return (
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact, index) => {
                const Icon = FACT_ICONS[index] ?? Hash;
                const unset = fact.value === "Not set";
                return (
                    <div
                        key={fact.label}
                        className="rounded-2xl border border-[#EAE5DA] bg-white p-3.5 shadow-2xs"
                    >
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#78716C]">
                            <Icon className="h-3 w-3" />
                            <span>{fact.label}</span>
                        </div>
                        <p
                            className={`mt-1 truncate text-[12.5px] font-semibold ${
                                unset ? "text-[#A8A29E]" : "text-[#1C1917]"
                            }`}
                            title={fact.value}
                        >
                            {fact.value}
                        </p>
                    </div>
                );
            })}

            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-3.5 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#78716C]">
                    <Tags className="h-3 w-3" />
                    <span>Tags</span>
                </div>
                {tags.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                        {tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full bg-[#FDF3D7] px-2 py-0.5 text-[10.5px] font-medium text-[#9A6B0A]"
                            >
                                {tag}
                            </span>
                        ))}
                        {tags.length > 3 && (
                            <span className="rounded-full bg-[#F5F2EB] px-2 py-0.5 text-[10.5px] font-medium text-[#78716C]">
                                +{tags.length - 3}
                            </span>
                        )}
                    </div>
                ) : (
                    <p className="mt-1 text-[12.5px] font-semibold text-[#A8A29E]">
                        No tags yet
                    </p>
                )}
            </div>
        </div>
    );
};

export default DetailsQuickFacts;
