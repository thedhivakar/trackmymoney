import React from "react";
import {
    ArrowLeftRight,
    AtSign,
    CalendarDays,
    ChartPie,
    ChevronRight,
    Clock3,
    LogOut,
    Settings,
    ShieldCheck,
    X,
} from "lucide-react";
import type { AuthUser } from "../types/finance";
import {
    formatAccountDate,
    getAccountAgeLabel,
} from "./settings/settingsUtils";

export interface ProfilePanelProps {
    user?: AuthUser | null;
    initials: string;
    onClose: () => void;
    onLogout: () => void | Promise<void>;
    onNavigate: (path: string) => void;
}

const DetailRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
}> = ({ icon, label, value }) => (
    <div className="flex items-center gap-3 px-3.5 py-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F6F1E4] text-[#9A6B0A]">
            {icon}
        </span>
        <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-[#A8A29E]">
                {label}
            </p>
            <div className="truncate text-[12px] font-medium text-[#1C1917]">
                {value}
            </div>
        </div>
    </div>
);

const QuickLink: React.FC<{
    icon: React.ReactNode;
    label: string;
    hint: string;
    onClick: () => void;
}> = ({ icon, label, hint, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="group flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left transition hover:bg-[#FCFBF7]"
    >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F6F1E4] text-[#9A6B0A] transition group-hover:bg-[#FDF3D7]">
            {icon}
        </span>
        <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold text-[#1C1917]">
                {label}
            </span>
            <span className="block truncate text-[10.5px] text-[#A8A29E]">
                {hint}
            </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#C8C2B6] transition group-hover:translate-x-0.5 group-hover:text-[#9A6B0A]" />
    </button>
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
    const joined = getAccountAgeLabel(user?.profileDate);
    const memberSince = formatAccountDate(user?.profileDate);
    const lastLogin = formatAccountDate(user?.lastLoginAt);
    const hasAvatar = Boolean(user?.avatarUrl);

    return (
        <aside className="slide-in-right fixed right-0 top-0 z-50 flex h-full w-[22rem] max-w-[88vw] flex-col overflow-hidden border-l border-[#EAE5DA] bg-[#FCFBF7] text-[#1C1917] shadow-[-24px_0_60px_rgba(28,25,23,0.22)]">
            {/* Hero */}
            <div className="relative shrink-0 overflow-hidden bg-[#1F1B16] px-5 pb-5 pt-4 text-[#F5F1E8]">
                <div className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-[#9A6B0A]/25 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-12 h-32 w-32 rounded-full bg-[#0B4F3A]/20 blur-2xl" />

                <div className="relative flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[#A8A29E] uppercase">
                        My account
                    </span>
                    <button
                        type="button"
                        aria-label="Close profile"
                        onClick={onClose}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="relative mt-4 flex items-center gap-3.5">
                    {hasAvatar ? (
                        <img
                            src={user?.avatarUrl ?? ""}
                            alt={displayName}
                            className="h-16 w-16 shrink-0 rounded-2xl border-2 border-[#F4E3B2]/70 object-cover"
                        />
                    ) : (
                        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 border-[#F4E3B2]/70 bg-[#9A6B0A] text-xl font-bold text-white">
                            {initials}
                        </span>
                    )}

                    <div className="min-w-0">
                        <h2 className="truncate text-base font-bold tracking-tight text-white">
                            {displayName}
                        </h2>
                        <p className="truncate text-[11.5px] text-[#A8A29E]">
                            @{cleanUsername || "account"}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#0B4F3A]/25 px-2 py-0.5 text-[9.5px] font-semibold text-[#7FCFAE]">
                                <span className="h-1 w-1 rounded-full bg-[#7FCFAE]" />
                                Signed in
                            </span>
                            {joined && (
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-medium text-[#D6D0C4]">
                                    {joined}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-[#EAE5DA] bg-white p-3 shadow-2xs">
                        <span className="flex items-center gap-1.5 text-[9.5px] font-medium tracking-wide text-[#A8A29E] uppercase">
                            <CalendarDays className="h-3 w-3 text-[#9A6B0A]" />
                            Member since
                        </span>
                        <p className="mt-1 truncate text-[11.5px] font-semibold text-[#1C1917]">
                            {memberSince ?? "Not available"}
                        </p>
                    </div>
                    <div className="rounded-xl border border-[#EAE5DA] bg-white p-3 shadow-2xs">
                        <span className="flex items-center gap-1.5 text-[9.5px] font-medium tracking-wide text-[#A8A29E] uppercase">
                            <Clock3 className="h-3 w-3 text-[#9A6B0A]" />
                            Last login
                        </span>
                        <p className="mt-1 truncate text-[11.5px] font-semibold text-[#1C1917]">
                            {lastLogin ?? "This session"}
                        </p>
                    </div>
                </div>

                <section>
                    <h3 className="mb-2 px-1 text-[10px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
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
                            label="Account status"
                            value={
                                <span className="inline-flex items-center gap-1 text-[#0B4F3A]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#0B4F3A]" />
                                    Active
                                </span>
                            }
                        />
                        <DetailRow
                            icon={<CalendarDays className="h-3.5 w-3.5" />}
                            label="Account created"
                            value={memberSince ?? "Not available"}
                        />
                    </div>
                </section>

                <section>
                    <h3 className="mb-2 px-1 text-[10px] font-semibold tracking-[0.14em] text-[#A8A29E] uppercase">
                        Quick links
                    </h3>
                    <div className="divide-y divide-[#F1EDE4] overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
                        <QuickLink
                            icon={<Settings className="h-3.5 w-3.5" />}
                            label="Account settings"
                            hint="Profile, password and preferences"
                            onClick={() => onNavigate("/settings")}
                        />
                        <QuickLink
                            icon={<ArrowLeftRight className="h-3.5 w-3.5" />}
                            label="Transactions"
                            hint="Review and manage your activity"
                            onClick={() => onNavigate("/transactions")}
                        />
                        <QuickLink
                            icon={<ChartPie className="h-3.5 w-3.5" />}
                            label="Reports"
                            hint="See spending trends and charts"
                            onClick={() => onNavigate("/reports")}
                        />
                    </div>
                </section>
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-[#EAE5DA] bg-white/90 px-5 py-4 backdrop-blur">
                <button
                    type="button"
                    onClick={() => void onLogout()}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#A3201A] text-xs font-semibold text-white shadow-[0_8px_20px_rgba(163,32,26,0.24)] transition hover:bg-[#871A15] active:scale-[0.99]"
                >
                    <LogOut className="h-4 w-4" />
                    Sign out
                </button>
                <p className="mt-2.5 text-center text-[9.5px] tracking-wide text-[#A8A29E] uppercase">
                    Track My Money · Secure session
                </p>
            </div>
        </aside>
    );
};

export default ProfilePanel;
