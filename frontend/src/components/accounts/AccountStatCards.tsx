import React from "react";
import { ArrowDownLeft, ArrowUpRight, Layers } from "lucide-react";
import { type AccountTotals, formatSpacedINR } from "./accountsUtils";

export interface AccountStatCardsProps {
    totals: AccountTotals;
    userName?: string;
}

interface MiniStatProps {
    label: string;
    value: string;
    icon: React.ReactNode;
    valueColor: string;
}

const MiniStat: React.FC<MiniStatProps> = ({
    label,
    value,
    icon,
    valueColor,
}) => (
    <div className="min-w-0 px-2 py-1.5 text-center sm:px-4">
        <span className="flex items-center justify-center gap-1 text-[9.5px] font-medium uppercase tracking-wide text-[#A8A29E] sm:text-[10px]">
            {icon}
            {label}
        </span>
        <span
            className={`mt-1 block truncate text-[11.5px] font-semibold tabular-nums sm:text-xs ${valueColor}`}
        >
            {value}
        </span>
    </div>
);

export const AccountStatCards: React.FC<AccountStatCardsProps> = ({
    totals,
    userName,
}) => {
    const { netWorth, totalIn, totalOut, accountCount } = totals;
    const trimmedName = userName?.trim();
    const heading = trimmedName ? `${trimmedName}'s Net Worth` : "Net Worth";

    return (
        <section className="mx-auto w-full max-w-4xl rounded-3xl border border-[#EAE5DA] bg-white px-4 py-7 text-center shadow-[0_18px_45px_-12px_rgba(28,25,23,0.28)] sm:px-6 sm:py-8">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#A8A29E] sm:text-[11px]">
                {heading}
            </p>
            <p
                className={`mt-2 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                    netWorth < 0 ? "text-[#A3201A]" : "text-[#1C1917]"
                }`}
            >
                {`${netWorth < 0 ? "-" : ""}${formatSpacedINR(
                    Math.abs(netWorth)
                )}`}
            </p>

            <div className="mx-auto mt-5 grid max-w-xl grid-cols-3 divide-x divide-[#EFECE4] rounded-2xl border border-[#EFECE4] bg-[#FCFBF7] py-1.5">
                <MiniStat
                    label="Money in"
                    value={formatSpacedINR(totalIn)}
                    icon={<ArrowDownLeft className="h-3 w-3 text-[#0B4F3A]" />}
                    valueColor="text-[#0B4F3A]"
                />
                <MiniStat
                    label="Money out"
                    value={formatSpacedINR(totalOut)}
                    icon={<ArrowUpRight className="h-3 w-3 text-[#A3201A]" />}
                    valueColor="text-[#A3201A]"
                />
                <MiniStat
                    label="Accounts"
                    value={String(accountCount)}
                    icon={<Layers className="h-3 w-3 text-[#9A6B0A]" />}
                    valueColor="text-[#1C1917]"
                />
            </div>
        </section>
    );
};

export default AccountStatCards;
