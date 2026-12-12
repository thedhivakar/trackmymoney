import React from "react";
import { ArrowRight, ReceiptText } from "lucide-react";
import { Link } from "react-router-dom";
import {
    CATEGORY_META,
    formatDisplayDate,
} from "../transactions/transactionUtils";
import { formatSpacedINR, type TopExpenseRow } from "./reportUtils";

export interface TopExpensesCardProps {
    items: TopExpenseRow[];
}

export const TopExpensesCard: React.FC<TopExpensesCardProps> = ({ items }) => (
    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FCEAEA] text-[#C8372D]">
                    <ReceiptText className="h-4 w-4" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Largest Expenses
                    </h2>
                    <p className="text-[11px] text-[#78716C]">
                        Biggest outflows in this period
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
                No expenses recorded in this period.
            </p>
        ) : (
            <ul className="mt-4 divide-y divide-[#EFECE4]">
                {items.map((item) => {
                    const meta = CATEGORY_META[item.category];
                    const Icon = meta.icon;

                    return (
                        <li key={item.id}>
                            <Link
                                to={`/transactions/${item.id}`}
                                className="flex items-center gap-3 py-3 transition hover:opacity-80"
                            >
                                <span
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold text-[#1C1917]">
                                        {item.title}
                                    </p>
                                    <p className="truncate text-[11px] text-[#78716C]">
                                        {item.category} ·{" "}
                                        {formatDisplayDate(item.date)}
                                    </p>
                                </div>
                                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#C8372D]">
                                    -{formatSpacedINR(item.amount)}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        )}
    </section>
);

export default TopExpensesCard;
