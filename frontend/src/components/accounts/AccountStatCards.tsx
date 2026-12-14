import React from "react";
import { Landmark } from "lucide-react";
import { type AccountTotals, formatSpacedINR } from "./accountsUtils";

export interface AccountStatCardsProps {
    totals: AccountTotals;
    userName?: string;
}

export const AccountStatCards: React.FC<AccountStatCardsProps> = ({
    totals,
    userName,
}) => {
    const { netWorth } = totals;
    const trimmedName = userName?.trim();
    const heading = trimmedName ? `${trimmedName}'s net worth` : "Net worth";

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E8EEF9] text-[#2F5AA8]">
                    <Landmark className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                        {heading}
                    </p>
                    <p
                        className={`mt-2 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                            netWorth < 0 ? "text-[#A3201A]" : "text-[#0B4F3A]"
                        }`}
                    >
                        {netWorth < 0 ? "-" : ""}
                        {formatSpacedINR(Math.abs(netWorth))}
                    </p>
                </div>
            </div>
        </section>
    );
};

export default AccountStatCards;
