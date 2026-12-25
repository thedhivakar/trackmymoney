import React from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { PageHeader } from "../ui/PageHeader";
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
    <PageHeader
        title={
            <span className="inline-flex flex-wrap items-center gap-2">
                {title}
                <span className="inline-flex items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2 py-0.5 text-[9.5px] font-semibold text-[#9A6B0A]">
                    <ShieldCheck className="h-3 w-3" /> Administrator
                </span>
            </span>
        }
        subtitle={subtitle}
        action={
            <>
                <div className="hidden text-right sm:block">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">Last synced</p>
                    <p className="text-[11px] font-medium text-[#78716C]">{lastUpdated ? formatAdminTime(lastUpdated) : "Not loaded"}</p>
                </div>
                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={refreshing}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-sm transition hover:bg-[#FCEBBE] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw className={`h-3.5 w-3.5 text-[#9A6B0A] ${refreshing ? "animate-spin" : ""}`} />
                    {refreshing ? "Syncing" : "Refresh"}
                </button>
            </>
        }
    />
);

export default AdminHeader;
