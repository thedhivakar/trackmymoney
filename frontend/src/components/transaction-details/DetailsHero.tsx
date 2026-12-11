import React from "react";
import {
    CalendarDays,
    Clock3,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import type { Transaction } from "../../types/finance";
import { CATEGORY_META } from "../transactions/transactionUtils";
import { formatSignedSpacedINR } from "./transactionDetailsUtils";

export interface DetailsHeroProps {
    transaction: Transaction;
}

export const DetailsHero: React.FC<DetailsHeroProps> = ({ transaction }) => {
    const meta = CATEGORY_META[transaction.category] ?? CATEGORY_META.Shopping;
    const CategoryIcon = meta.icon;
    const isExpense = transaction.amount < 0;
    const TrendIcon = isExpense ? TrendingDown : TrendingUp;

    return (
        <div className="mb-5 overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.02)]">
            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                    <div
                        className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border ${meta.badge}`}
                    >
                        <CategoryIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-lg font-bold tracking-tight text-stone-900">
                                {transaction.title}
                            </h1>
                            <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.badge}`}
                            >
                                <CategoryIcon className="h-3 w-3" />
                                {transaction.category}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-stone-500">
                            {transaction.subtitle}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F2EB] px-2.5 py-1 font-medium text-stone-600">
                                <CalendarDays className="h-3 w-3" />
                                {transaction.date}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F2EB] px-2.5 py-1 font-medium text-stone-600">
                                <Clock3 className="h-3 w-3" />
                                {transaction.time}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F2EB] px-2.5 py-1 font-medium text-stone-600">
                                {transaction.account}
                            </span>
                            <span className="rounded-full bg-[#F5F2EB] px-2.5 py-1 font-medium capitalize text-stone-600">
                                {transaction.type}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="shrink-0 rounded-xl border border-[#EFECE4] bg-[#FAF8F3] px-4 py-3 text-left sm:text-right">
                    <span className="block text-[11px] text-stone-500">
                        {isExpense ? "Amount spent" : "Amount received"}
                    </span>
                    <span
                        className={`mt-0.5 flex items-center gap-1.5 text-lg font-bold tabular-nums sm:justify-end ${
                            isExpense ? "text-[#C8372D]" : "text-[#1B5E3A]"
                        }`}
                    >
                        <TrendIcon className="h-4 w-4" />
                        {formatSignedSpacedINR(transaction.amount)}
                    </span>
                    <span className="mt-1 block text-[10.5px] text-stone-500">
                        {transaction.month}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default DetailsHero;
