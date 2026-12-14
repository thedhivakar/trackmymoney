import React from "react";
import { CalendarClock, Plus } from "lucide-react";

export interface BillsHeaderProps {
    onAdd: () => void;
}

export const BillsHeader: React.FC<BillsHeaderProps> = ({ onAdd }) => (
    <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#FDF3D7] to-[#F6E4AE] text-[#9A6B0A] shadow-sm">
                <CalendarClock className="h-5 w-5" />
            </span>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Bills &amp; Subscriptions
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Keep recurring payments and upcoming dues in one place.
                </p>
            </div>
        </div>

        <button
            type="button"
            onClick={onAdd}
            className="group inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-sm transition hover:bg-[#FCEBBE] hover:shadow-md"
        >
            <Plus className="h-4 w-4 text-[#9A6B0A] transition group-hover:scale-110" />
            <span>Add bill</span>
        </button>
    </div>
);

export default BillsHeader;
