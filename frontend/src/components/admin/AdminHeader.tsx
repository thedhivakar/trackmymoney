import React from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { formatAdminTime } from "./adminUtils";

export interface AdminHeaderProps {
    title?: string;
    subtitle?: string;
    lastUpdated?: string | null;
    refreshing?: boolean;
    onRefresh: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
    title = "Admin console",
    subtitle = "Every account, signup and tracked rupee across Track My Money.",
    lastUpdated,
    refreshing = false,
    onRefresh,
}) => (
    <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#FDF3D7] to-[#F6E4AE] text-[#9A6B0A] shadow-sm">
                <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        {title}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2 py-0.5 text-[9.5px] font-semibold text-[#9A6B0A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C08A0B]" />
                        Administrator
                    </span>
                </div>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    {subtitle}
                </p>
            </div>
        </div>

        <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
                    Last synced
                </p>
                <p className="text-[11px] font-medium text-[#78716C]">
                    {lastUpdated ? formatAdminTime(lastUpdated) : "Not loaded"}
                </p>
            </div>
            <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-sm transition hover:bg-[#FCEBBE] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
                <RefreshCw
                    className={`h-3.5 w-3.5 text-[#9A6B0A] ${
                        refreshing ? "animate-spin" : ""
                    }`}
                />
                {refreshing ? "Syncing" : "Refresh"}
            </button>
        </div>
    </div>
);

export default AdminHeader;
