import React from "react";
import { ArrowRight, ReceiptText } from "lucide-react";
import { Link } from "react-router-dom";
import type { Transaction } from "../../types/finance";
import {
    CATEGORY_META,
    formatDisplayDate,
    formatSpacedINR,
} from "../transactions/transactionUtils";

export interface OverviewRecentTransactionsProps {
    items: Transaction[];
}

export const OverviewRecentTransactions: React.FC<
    OverviewRecentTransactionsProps
> = ({ items }) => (
    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                    <ReceiptText className="h-4 w-4" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Recent Transactions
                    </h2>
                    <p className="text-[11px] text-[#78716C]">
                        Your latest activity
                    </p>
                </div>
            </div>
            <Link
                to="/transactions"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6B0A] hover:underline"
            >
                View all
                <ArrowRight className="h-3 w-3" />
            </Link>
        </div>

        {items.length === 0 ? (
            <p className="mt-6 py-8 text-center text-xs text-[#78716C]">
                No transactions yet. Add one to see it here.
            </p>
        ) : (
            <ul className="mt-4 divide-y divide-[#EFECE4]">
                {items.map((tx) => {
                    const meta = CATEGORY_META[tx.category];
                    const Icon = meta.icon;
                    const isIncome = tx.amount > 0;

                    return (
                        <li key={tx.id}>
                            <Link
                                to={`/transactions/${tx.id}`}
                                state={{ transaction: tx }}
                                className="flex items-center gap-3 py-3 transition hover:opacity-80"
                            >
                                <span
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold text-[#1C1917]">
                                        {tx.title}
                                    </p>
                                    <p className="truncate text-[11px] text-[#78716C]">
                                        {tx.category} · {formatDisplayDate(tx.date)}
                                    </p>
                                </div>
                                <span
                                    className={`shrink-0 text-xs font-semibold tabular-nums ${
                                        isIncome
                                            ? "text-[#1B5E3A]"
                                            : "text-[#C8372D]"
                                    }`}
                                >
                                    {isIncome ? "+" : "-"}
                                    {formatSpacedINR(tx.amount)}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        )}
    </section>
);

export default OverviewRecentTransactions;
