import React, { useState } from "react";
import {
    AtSign,
    ChevronRight,
    Database,
    LogOut,
    Settings,
    ShieldCheck,
    X,
} from "lucide-react";
import { toast } from "sonner";
import type { AuthUser } from "../types/finance";
import { loadDemoData } from "../utils/loadDemoData";

export interface ProfilePanelProps {
    user?: AuthUser | null;
    initials: string;
    onClose: () => void;
    onLogout: () => void | Promise<void>;
    onNavigate: (path: string) => void;
}

const ActionRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    description: string;
    onClick: () => void;
}> = ({ icon, label, description, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#EAE5DA] bg-white px-3.5 py-3 text-left shadow-sm transition hover:border-[#D9D2C4] hover:bg-[#FFFEFB]"
    >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F0EFEB] text-[#78716C]">
            {icon}
        </span>
        <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium text-[#1C1917]">{label}</p>
            <p className="truncate text-[10.5px] text-[#78716C]">{description}</p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#C7C0B3]" />
    </button>
);

const DetailRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: string;
}> = ({ icon, label, value }) => (
    <div className="flex items-center gap-3 px-4 py-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F0EFEB] text-[#78716C]">
            {icon}
        </span>
        <div className="min-w-0 flex-1">
            <p className="text-[10.5px] text-[#78716C]">{label}</p>
            <p className="truncate text-[12px] font-medium text-[#1C1917]">{value}</p>
        </div>
    </div>
);



export const ProfilePanel: React.FC<ProfilePanelProps> = ({
    user,
    initials,
    onClose,
    onLogout,
    onNavigate,
}) => {
    const displayName =
        user?.name?.trim() || user?.username?.trim() || "Account";
    const cleanUsername = user?.username?.trim().replace(/^@/, "") || "";
    const usernameMatchesName =
        cleanUsername.toLowerCase() === displayName.toLowerCase();
    const hasAvatar = Boolean(user?.avatarUrl);
    const [seeding, setSeeding] = useState(false);

    const handleLoadDemoData = async () => {
        if (seeding) return;
        setSeeding(true);
        try {
            const result = await loadDemoData();
            toast.success(
                `Loaded ${result.year} demo data`,
                { description: `${result.transactionCount} transactions added across all pages.` }
            );
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Could not load demo data."
            );
            setSeeding(false);
        }
    };

    return (
        <aside className="slide-in-right fixed right-0 top-0 z-50 flex h-full w-[23rem] max-w-[92vw] flex-col overflow-hidden border-l border-[#EAE5DA] bg-[#FAF8F3] text-[#1C1917] shadow-[-24px_0_60px_rgba(28,25,23,0.2)]">
            {/* Hero */}
            <div className="relative shrink-0 border-b border-[#EAE5DA] bg-[#FAF8F3] px-6 pb-7 pt-5 text-[#57534E]">
                <div className="relative flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-[0.18em] text-[#52745A] uppercase">
                        Profile
                    </span>
                    <button
                        type="button"
                        aria-label="Close profile"
                        onClick={onClose}
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#EAE5DA] bg-white text-[#78716C] transition hover:bg-[#F5F2EB]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="relative mt-5 flex flex-col items-center gap-3 rounded-2xl border border-[#EAE5DA] bg-white p-4 text-center">
                    {hasAvatar ? (
                        <img
                            src={user?.avatarUrl ?? ""}
                            alt={displayName}
                            className="h-28 w-28 shrink-0 rounded-3xl border-2 border-white object-cover shadow-sm"
                        />
                    ) : (
                        <span className="grid h-28 w-28 shrink-0 place-items-center rounded-3xl border-2 border-white bg-[#F0EFEB] text-3xl font-semibold text-[#57534E] shadow-sm">
                            {initials}
                        </span>
                    )}

                    <div className="min-w-0">
                        <h2 className="truncate text-[17px] font-bold tracking-tight text-[#1C1917]">
                            {displayName}
                        </h2>
                        {!usernameMatchesName && (
                            <p className="truncate text-[11.5px] text-[#78716C]">
                                @{cleanUsername || "account"}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto bg-[#FAF8F3] px-6 py-6">
                {user?.role !== "admin" && (
                    <section className="space-y-2">
                        <ActionRow
                            icon={<Settings className="h-3.5 w-3.5" />}
                            label="Settings"
                            description="Profile, preferences and connections"
                            onClick={() => {
                                onClose();
                                onNavigate("/settings");
                            }}
                        />
                        <ActionRow
                            icon={<Database className="h-3.5 w-3.5" />}
                            label={seeding ? "Loading demo data..." : `Load ${new Date().getFullYear()} demo data`}
                            description="Testing: full-year transactions, charts & page data"
                            onClick={() => void handleLoadDemoData()}
                        />
                    </section>
                )}

                <section>
                    <h3 className="mb-2.5 px-1 text-[10px] font-bold tracking-[0.14em] text-[#8C8A80] uppercase">
                        Account details
                    </h3>
                    <div className="divide-y divide-[#F1EDE4] overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                        <DetailRow
                            icon={<AtSign className="h-3.5 w-3.5" />}
                            label="Username"
                            value={`@${cleanUsername || "account"}`}
                        />
                        <DetailRow
                            icon={<ShieldCheck className="h-3.5 w-3.5" />}
                            label="Role"
                            value={
                                user?.role === "admin"
                                    ? "Administrator"
                                    : "Member"
                            }
                        />
                    </div>
                </section>
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-[#EAE5DA] bg-[#FAF8F3] px-6 py-5">
                <button
                    type="button"
                    onClick={() => void onLogout()}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCA9A4] bg-white text-[13px] font-semibold text-[#A3201A] shadow-sm transition hover:bg-[#FBEAE8] active:scale-[0.99]"
                >
                    <LogOut className="h-4 w-4" />
                    Sign out
                </button>
            </div>
        </aside>
    );
};

export default ProfilePanel;
