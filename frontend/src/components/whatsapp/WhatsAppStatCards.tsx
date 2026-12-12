import React from "react";
import {
    Gauge,
    Link2,
    Radio,
    Target,
    Unplug,
} from "lucide-react";
import type { WhatsAppStatus } from "../../services/whatsappApi";

export interface WhatsAppStatCardsProps {
    status: WhatsAppStatus | null;
    loading: boolean;
}

interface StatCardProps {
    label: string;
    value: string;
    hint: string;
    icon: React.ReactNode;
    iconBox: string;
    valueColor: string;
}

const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    hint,
    icon,
    iconBox,
    valueColor,
}) => (
    <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#78716C]">{label}</span>
            <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${iconBox}`}
            >
                {icon}
            </span>
        </div>
        <p className={`mt-2 text-xl font-bold tabular-nums ${valueColor}`}>
            {value}
        </p>
        <p className="mt-1 truncate text-[11px] text-[#A8A29E]">{hint}</p>
    </div>
);

export const WhatsAppStatCards: React.FC<WhatsAppStatCardsProps> = ({
    status,
    loading,
}) => {
    const connected = Boolean(status?.connected);
    const mode = status?.provider.mode ?? "mock";
    const budgets = status?.snapshot.budgets ?? 0;
    const goals = status?.snapshot.goals ?? 0;
    const pending = loading && !status;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
                label="Connection"
                value={pending ? "\u2014" : connected ? "Linked" : "Not linked"}
                hint={
                    connected
                        ? status?.number || "WhatsApp number linked"
                        : "Link a number to start"
                }
                icon={
                    connected ? (
                        <Link2 className="h-4 w-4" />
                    ) : (
                        <Unplug className="h-4 w-4" />
                    )
                }
                iconBox={
                    connected
                        ? "bg-[#E4F1EA] text-[#0B4F3A]"
                        : "bg-[#EFECE4] text-[#736E5E]"
                }
                valueColor={
                    connected ? "text-[#0B4F3A]" : "text-[#1C1917]"
                }
            />
            <StatCard
                label="Channel"
                value={mode === "live" ? "Live" : "Mock"}
                hint={
                    mode === "live"
                        ? "WhatsApp Cloud API configured"
                        : "In-app simulator works fully"
                }
                icon={<Radio className="h-4 w-4" />}
                iconBox={
                    mode === "live"
                        ? "bg-[#E4F1EA] text-[#0B4F3A]"
                        : "bg-[#FDF3D7] text-[#9A6B0A]"
                }
                valueColor={
                    mode === "live" ? "text-[#0B4F3A]" : "text-[#9A6B0A]"
                }
            />
            <StatCard
                label="Budgets synced"
                value={pending ? "\u2014" : String(budgets)}
                hint="Available in WhatsApp replies"
                icon={<Gauge className="h-4 w-4" />}
                iconBox="bg-[#FDF3D7] text-[#9A6B0A]"
                valueColor="text-[#1C1917]"
            />
            <StatCard
                label="Goals synced"
                value={pending ? "\u2014" : String(goals)}
                hint="Progress available on demand"
                icon={<Target className="h-4 w-4" />}
                iconBox="bg-[#E4F1EA] text-[#0B4F3A]"
                valueColor="text-[#1C1917]"
            />
        </div>
    );
};

export default WhatsAppStatCards;
