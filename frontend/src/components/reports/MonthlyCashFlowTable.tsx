import React from "react";
import { Inbox, Loader2 } from "lucide-react";
import {
    type MonthlySummaryRow,
    formatSpacedINR,
} from "./reportUtils";

export interface MonthlyCashFlowTableProps {
    loading: boolean;
    rows: MonthlySummaryRow[];
    effectiveYear: string;
}

export const MonthlyCashFlowTable: React.FC<MonthlyCashFlowTableProps> = ({
    loading,
    rows,
    effectiveYear,
}) => {
    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center gap-2 rounded-2xl border border-[#EAE5DA] bg-white text-xs text-[#78716C]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating report...</span>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
                <h2 className="text-sm font-semibold text-[#1C1917]">
                    Monthly Cash Flow
                </h2>
                {effectiveYear !== "all" && (
                    <span className="rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A6B0A]">
                        {effectiveYear}
                    </span>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead>
                        <tr className="border-b border-[#EFECE4] bg-[#FCFBF7] text-[11px] font-semibold tracking-[0.05em] text-[#736E5E] uppercase">
                            <th className="px-5 py-3">Month</th>
                            <th className="px-5 py-3">Income</th>
                            <th className="px-5 py-3">Expense</th>
                            <th className="px-5 py-3 text-right">Net</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-5 py-10">
                                    <div className="flex flex-col items-center gap-2 text-[#78716C]">
                                        <Inbox className="h-5 w-5 text-[#C8C2B6]" />
                                        <span>
                                            {effectiveYear !== "all"
                                                ? `No monthly records found for ${effectiveYear}.`
                                                : "No monthly records available."}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            rows.map((row) => (
                                <tr key={row.month} className="hover:bg-[#FAF7F0]">
                                    <td className="px-5 py-3.5 font-medium text-[#1C1917]">
                                        {row.month}
                                    </td>
                                    <td className="px-5 py-3.5 tabular-nums text-[#1B5E3A]">
                                        +{formatSpacedINR(row.income)}
                                    </td>
                                    <td className="px-5 py-3.5 tabular-nums text-[#C8372D]">
                                        -{formatSpacedINR(row.expense)}
                                    </td>
                                    <td
                                        className={`px-5 py-3.5 text-right font-semibold tabular-nums ${
                                            row.net < 0
                                                ? "text-[#C8372D]"
                                                : "text-[#1C1917]"
                                        }`}
                                    >
                                        {row.net < 0 ? "-" : "+"}
                                        {formatSpacedINR(row.net)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MonthlyCashFlowTable;
