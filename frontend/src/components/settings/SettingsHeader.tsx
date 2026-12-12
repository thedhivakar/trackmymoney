import React from "react";
import { ShieldCheck } from "lucide-react";

export const SettingsHeader: React.FC = () => (
    <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Settings
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Manage your profile and account security
                </p>
            </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6E9DF] bg-[#E4F1EA] px-3 py-1.5 text-[11px] font-semibold text-[#0B4F3A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Account secured
        </span>
    </div>
);

export default SettingsHeader;
