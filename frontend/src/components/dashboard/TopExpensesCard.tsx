import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, Inbox, ReceiptText } from "lucide-react";
import {
    CATEGORY_META,
    formatDisplayDate,
    formatSpacedINR,
} from "../transactions/transactionUtils";
import type { TopExpenseRow } from "../reports/reportUtils";

export interface TopExpensesCardProps {
    rows: TopExpenseRow[];
    monthLabel: string;
}

export const TopExpensesCard: React.FC<TopExpensesCardProps> = ({
    rows,
    monthLabel,
}) => (
    <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                    <ReceiptText className="h-4 w-4" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Top Expenses
                    </h2>
                    <p className="text-[11px] text-[#78716C]">
                        Largest spends in {monthLabel}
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

        {rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-xs text-[#78716C]">
                <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                <span>No expenses recorded for this month.</span>
            </div>
        ) : (
            <ul className="mt-4 divide-y divide-[#EFECE4]">
                {rows.map((row) => {
                    const meta = CATEGORY_META[row.category];
                    const Icon = meta.icon;

                    return (
                        <li key={row.id}>
                            <Link
                                to={`/transactions/${row.id}`}
                                className="group flex items-center gap-3 py-2.5 transition"
                            >
                                <span
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${meta.iconBox}`}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold text-[#1C1917]">
                                        {row.title}
                                    </p>
                                    <p className="truncate text-[11px] text-[#78716C]">
                                        {row.category} ·{" "}
                                        {formatDisplayDate(row.date)}
                                    </p>
                                </div>
                                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#A3201A]">
                                    -{formatSpacedINR(row.amount)}
                                </span>
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#C8C2B6] transition group-hover:translate-x-0.5 group-hover:text-[#9A6B0A]" />
                            </Link>
                        </li>
                    );
                })}
            </ul>
        )}
    </section>
);

export default TopExpensesCard;
