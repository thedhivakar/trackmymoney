import React from "react";
import { Settings, ShieldCheck } from "lucide-react";

export const SettingsHeader: React.FC = () => (
    <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]">
                <Settings className="h-5 w-5" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Settings
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Manage your profile, security, and device preferences
                </p>
            </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDEBE2] bg-[#E6F4EC] px-3 py-1.5 text-[11px] font-semibold text-[#1B5E3A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Account secured
        </span>
    </div>
);

export default SettingsHeader;
