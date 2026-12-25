import React from "react";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";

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
    <PageHeader
        title={loginLabel ? `${greeting} ${loginLabel}` : greeting}
        subtitle={quote}
        action={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 py-1.5 text-[11px] font-medium text-[#78716C]">
                <CalendarDays className="h-3.5 w-3.5 text-[#9A6B0A]" />
                {dateLabel}
            </span>
        }
    />
);

export default OverviewHeader;
