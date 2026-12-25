import React from "react";
import type { BillSummary } from "./billsUtils";
import { formatSpacedINR } from "../transactions/transactionUtils";

export interface BillSummaryStripProps {
    summary: BillSummary;
}

export const BillSummaryStrip: React.FC<BillSummaryStripProps> = ({
    summary,
}) => (
    <div className="flex justify-end">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#EAE5DA] bg-white px-3 py-1.5 shadow-2xs sm:gap-3">
            <span className="flex items-baseline gap-1 text-[11px]">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                    Monthly
                </span>
                <span className="font-bold tabular-nums text-[#1C1917]">
                    {formatSpacedINR(summary.monthlyOutflow)}
                </span>
            </span>
            <span className="h-3.5 w-px bg-[#EAE5DA]" />
            <span className="flex items-baseline gap-1 text-[11px]">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                    Due soon
                </span>
                <span className="font-bold tabular-nums text-[#9A6B0A]">
                    {formatSpacedINR(summary.dueAmount)}
                </span>
            </span>
            <span className="h-3.5 w-px bg-[#EAE5DA]" />
            <span className="flex items-baseline gap-1 text-[11px]">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#A8A29E]">
                    Overdue
                </span>
                <span
                    className={`font-bold tabular-nums ${
                        summary.overdueAmount > 0 ? "text-[#A3201A]" : "text-[#78716C]"
                    }`}
                >
                    {formatSpacedINR(summary.overdueAmount)}
                </span>
            </span>
        </div>
    </div>
);

export default BillSummaryStrip;
