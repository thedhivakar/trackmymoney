import React from "react";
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
            <div className="mx-auto flex min-h-[96px] max-w-md flex-col items-center justify-center text-center">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                    {heading}
                </p>
                <p
                    className={`mt-2 text-4xl font-bold tracking-tight tabular-nums text-[#1C1917] sm:text-5xl ${
                        netWorth < 0 ? "text-[#A3201A]" : "text-[#1C1917]"
                    }`}
                >
                    {netWorth < 0 ? "-" : ""}
                    {formatSpacedINR(Math.abs(netWorth))}
                </p>
            </div>
        </section>
    );
};

export default AccountStatCards;

