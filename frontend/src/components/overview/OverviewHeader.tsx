import React from "react";
import { CalendarDays } from "lucide-react";

export interface OverviewHeaderProps {
    greeting: string;
    loginLabel: string;
    quote: string;
    dateLabel: string;
}

export const OverviewHeader: React.FC<OverviewHeaderProps> = ({
    greeting,
    loginLabel,
    quote,
    dateLabel,
}) => (
    <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                {loginLabel ? `${greeting}, ${loginLabel}` : greeting}
            </h1>
            <p className="mt-1 text-xs text-[#78716C]">{quote}</p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 py-1.5 text-[11px] font-medium text-[#78716C]">
            <CalendarDays className="h-3.5 w-3.5 text-[#9A6B0A]" />
            {dateLabel}
        </span>
    </div>
);

export default OverviewHeader;
