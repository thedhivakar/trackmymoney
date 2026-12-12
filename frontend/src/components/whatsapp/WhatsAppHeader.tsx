import React from "react";
import { Radio } from "lucide-react";
import type { WhatsAppStatus } from "../../services/whatsappApi";

export interface WhatsAppHeaderProps {
    status: WhatsAppStatus | null;
}

export const WhatsAppHeader: React.FC<WhatsAppHeaderProps> = ({ status }) => {
    const mode = status?.provider.mode ?? "mock";
    const connected = Boolean(status?.connected);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                        WhatsApp
                    </h1>
                    <p className="mt-0.5 text-xs text-[#78716C]">
                        Manage money with a message. The app stays your
                        dashboard.
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${
                        connected
                            ? "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]"
                            : "border-[#EAE5DA] bg-white text-[#78716C]"
                    }`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${
                            connected ? "bg-[#0B4F3A]" : "bg-[#C8C2B6]"
                        }`}
                    />
                    {connected ? "Connected" : "Not connected"}
                </span>
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${
                        mode === "live"
                            ? "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]"
                            : "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                    }`}
                >
                    <Radio className="h-3 w-3" />
                    {mode === "live" ? "Live channel" : "Mock mode"}
                </span>
            </div>
        </div>
    );
};

export default WhatsAppHeader;
