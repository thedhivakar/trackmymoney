import React from "react";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Landmark,
    Layers,
} from "lucide-react";
import { type AccountTotals, formatSpacedINR } from "./accountsUtils";

export interface AccountStatCardsProps {
    totals: AccountTotals;
}

interface StatCardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor: string;
}

const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
}) => (
    <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#78716C]">{label}</span>
            <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${iconBox}`}
            >
                {icon}
            </span>
        </div>
        <p className={`mt-2 text-xl font-bold tabular-nums ${valueColor}`}>
            {value}
        </p>
        <p className="mt-1 text-[11px] text-[#A8A29E]">{hint}</p>
    </div>
);

export const AccountStatCards: React.FC<AccountStatCardsProps> = ({
    totals,
}) => {
    const { netWorth, totalIn, totalOut, accountCount } = totals;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label="Net Worth"
                value={`${netWorth < 0 ? "-" : ""}${formatSpacedINR(
                    Math.abs(netWorth)
                )}`}
                hint="Opening balances + all transactions"
                icon={<Landmark className="h-4 w-4" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                valueColor={netWorth < 0 ? "text-[#C8372D]" : "text-[#1C1917]"}
            />
            <StatCard
                label="Money In"
                value={formatSpacedINR(totalIn)}
                hint="Income across every account"
                icon={<ArrowDownLeft className="h-4 w-4" />}
                iconBox="bg-[#E6F4EC] text-[#1B5E3A]"
                valueColor="text-[#1B5E3A]"
            />
            <StatCard
                label="Money Out"
                value={formatSpacedINR(totalOut)}
                hint="Expenses across every account"
                icon={<ArrowUpRight className="h-4 w-4" />}
                iconBox="bg-[#FCEAEA] text-[#C8372D]"
                valueColor="text-[#C8372D]"
            />
            <StatCard
                label="Accounts"
                value={String(accountCount)}
                hint="Tracked in this workspace"
                icon={<Layers className="h-4 w-4" />}
                iconBox="bg-[#EFECE4] text-[#736E5E]"
                valueColor="text-[#1C1917]"
            />
        </div>
    );
};

export default AccountStatCards;
