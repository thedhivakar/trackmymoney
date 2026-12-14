import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export interface AdminErrorBannerProps {
    error: string;
    onRetry: () => void;
}

export const AdminErrorBanner: React.FC<AdminErrorBannerProps> = ({
    error,
    onRetry,
}) => (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F4E3B2] bg-[#FDF3D7] px-3.5 py-2.5 text-[11px] text-[#9A6B0A]">
        <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Showing the last loaded data. {error}
        </span>
        <button
            type="button"
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-semibold transition hover:bg-white"
        >
            <RefreshCw className="h-3 w-3" />
            Retry
        </button>
    </div>
);

export interface AdminErrorStateProps {
    error: string;
    onRetry: () => void;
}

export const AdminErrorState: React.FC<AdminErrorStateProps> = ({
    error,
    onRetry,
}) => (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D9D2C4] bg-white px-6 py-14 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FBEAE8] text-[#A3201A]">
            <AlertTriangle className="h-5 w-5" />
        </span>
        <div>
            <h2 className="text-sm font-semibold text-[#1C1917]">
                Admin data could not be loaded
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-[#78716C]">
                {error}
            </p>
        </div>
        <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-[11px] font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
        >
            <RefreshCw className="h-3.5 w-3.5 text-[#9A6B0A]" />
            Try again
        </button>
    </div>
);

export default AdminErrorState;
