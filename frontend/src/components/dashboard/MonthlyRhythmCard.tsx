import React from "react";
import { CalendarDays, ReceiptText, Wallet, Zap } from "lucide-react";
import type { ReportStats } from "../reports/reportUtils";
import { formatSpacedINR } from "../reports/reportUtils";
import type { DashboardRhythm } from "./useDashboardData";

export interface MonthlyRhythmCardProps {
    rhythm: DashboardRhythm;
    stats: ReportStats;
    monthLabel: string;
}

interface RhythmRowProps {
    icon: React.ReactNode;
    label: string;
    value: string;
    hint: string;
}

const RhythmRow: React.FC<RhythmRowProps> = ({
    icon,
    label,
    value,
    hint,
}) => (
    <div className="flex items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F6F1E4] text-[#9A6B0A]">
            {icon}
        </span>
        <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-[#78716C]">{label}</p>
            <p className="truncate text-[10.5px] text-[#A8A29E]">{hint}</p>
        </div>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[#1C1917]">
            {value}
        </span>
    </div>
);

export const MonthlyRhythmCard: React.FC<MonthlyRhythmCardProps> = ({
    rhythm,
    stats,
    monthLabel,
}) => (
    <section className="flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                <Zap className="h-4 w-4" />
            </span>
            <div>
                <h2 className="text-sm font-semibold text-[#1C1917]">
                    Monthly Rhythm
                </h2>
                <p className="text-[11px] text-[#78716C]">
                    How spending was paced in {monthLabel}
                </p>
            </div>
        </div>

        {stats.transactionCount === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-xs text-[#78716C]">
                <CalendarDays className="h-5 w-5 text-[#C8C2B6]" />
                <span>No activity to summarise yet.</span>
            </div>
        ) : (
            <div className="mt-4 flex-1 space-y-3.5">
                <RhythmRow
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="Active spend days"
                    value={String(rhythm.activeDays)}
                    hint="Days with at least one expense"
                />
                <RhythmRow
                    icon={<Wallet className="h-4 w-4" />}
                    label="Average daily spend"
                    value={formatSpacedINR(rhythm.averageDailySpend)}
                    hint="On days you spent money"
                />
                <RhythmRow
                    icon={<Zap className="h-4 w-4" />}
                    label="Busiest day"
                    value={rhythm.busiestDayLabel ?? "—"}
                    hint={
                        rhythm.busiestDayAmount > 0
                            ? `${formatSpacedINR(
                                  rhythm.busiestDayAmount
                              )} spent`
                            : "No expense-heavy day"
                    }
                />
                <RhythmRow
                    icon={<ReceiptText className="h-4 w-4" />}
                    label="Average per expense"
                    value={formatSpacedINR(rhythm.averageExpense)}
                    hint="Across every expense this month"
                />
            </div>
        )}
    </section>
);

export default MonthlyRhythmCard;
