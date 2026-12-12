import React from "react";
import {
    CalendarClock,
    PieChart,
    PiggyBank,
    ReceiptText,
    Sparkles,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";
import type {
    ReportInsight,
    ReportInsightIcon,
    ReportInsightTone,
} from "./reportUtils";

export interface ReportInsightsCardProps {
    insights: ReportInsight[];
}

const ICON_MAP: Record<ReportInsightIcon, LucideIcon> = {
    savings: PiggyBank,
    trend: TrendingUp,
    category: PieChart,
    calendar: CalendarClock,
    receipt: ReceiptText,
};

const TONE_CLASS: Record<ReportInsightTone, string> = {
    positive: "bg-[#E6F4EC] text-[#1B5E3A]",
    warning: "bg-[#FCEAEA] text-[#C8372D]",
    neutral: "bg-[#EFECE4] text-[#736E5E]",
    info: "bg-[#FDF3D7] text-[#9A6B0A]",
};

export const ReportInsightsCard: React.FC<ReportInsightsCardProps> = ({
    insights,
}) => (
    <section className="flex h-full flex-col rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                <Sparkles className="h-4 w-4" />
            </span>
            <div>
                <h2 className="text-sm font-semibold text-[#1C1917]">
                    Smart Insights
                </h2>
                <p className="text-[11px] text-[#78716C]">
                    Auto-generated from your data
                </p>
            </div>
        </div>

        <ul className="mt-4 space-y-3">
            {insights.map((insight) => {
                const Icon = ICON_MAP[insight.icon];

                return (
                    <li key={insight.id} className="flex gap-2.5">
                        <span
                            className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                                TONE_CLASS[insight.tone]
                            }`}
                        >
                            <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1C1917]">
                                {insight.title}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-[#78716C]">
                                {insight.detail}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ul>
    </section>
);

export default ReportInsightsCard;
