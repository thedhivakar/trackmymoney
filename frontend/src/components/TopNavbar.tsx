import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, Menu, Search, Settings, X } from "lucide-react";
import type { AuthUser } from "../types/finance";

export interface TopNavbarProps {
    user?: AuthUser | null;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onLogout: () => void | Promise<void>;
    onOpenMobileSidebar: () => void;
}

const getInitials = (user?: AuthUser | null): string => {
    const name = user?.name?.trim();
    if (name) {
        const parts = name.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    }

    const username = user?.username?.trim().replace(/^@/, "");
    if (username) {
        return username.slice(0, 2).toUpperCase();
    }

    return "AC";
};

export const TopNavbar: React.FC<TopNavbarProps> = ({
    user,
    searchQuery,
    onSearchChange,
    onLogout,
    onOpenMobileSidebar,
}) => {
    const navigate = useNavigate();
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const displayName =
        user?.name?.trim() || user?.username?.trim() || "Account";
    const cleanUsername = user?.username?.trim().replace(/^@/, "") || "";
    const initials = getInitials(user);

    useEffect(() => {
        if (!profileOpen) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setProfileOpen(false);
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [profileOpen]);

    const handleSearchKeyDown = (
        event: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (event.key === "Enter") {
            event.currentTarget.blur();
            navigate("/transactions");
        }
        if (event.key === "Escape") {
            onSearchChange("");
            event.currentTarget.blur();
        }
    };

    const handleLogout = async () => {
        setProfileOpen(false);
        await onLogout();
    };

    const openProfile = () => {
        setNotificationsOpen(false);
        setProfileOpen(true);
    };

    const hasSearch = searchQuery.length > 0;

    return (
        <header className="app-topbar relative z-[45] flex h-14 shrink-0 items-center gap-3 border-b border-[#3A3428] bg-[#1F1B16] px-3 text-[#E7E1D4] sm:px-4">
            <button
                type="button"
                aria-label="Open navigation menu"
                onClick={onOpenMobileSidebar}
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white lg:hidden"
            >
                <Menu className="h-4 w-4" />
            </button>

            <div className="ml-auto flex items-center gap-0.5">
                <div className="group relative flex h-10 items-center">
                    <Search className="pointer-events-none absolute left-2.5 z-10 h-4 w-4 text-[#A8A29E]" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(event) => onSearchChange(event.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        placeholder="Search transactions"
                        aria-label="Search transactions"
                        className={`h-10 rounded-full bg-transparent text-xs text-[#F5F1E8] outline-none transition-all duration-300 ease-out placeholder:text-transparent group-hover:placeholder:text-[#8C8475] group-focus-within:placeholder:text-[#8C8475] ${
                            hasSearch
                                ? "w-44 pl-8 pr-2 sm:w-60"
                                : "w-10 pl-8 pr-0 group-hover:w-44 group-hover:pr-2 group-focus-within:w-44 group-focus-within:pr-2 sm:group-hover:w-60 sm:group-focus-within:w-60"
                        }`}
                    />
                </div>

                <div className="relative">
                    <button
                        type="button"
                        aria-label="Notifications"
                        title="Notifications"
                        aria-expanded={notificationsOpen}
                        onClick={() => {
                            setProfileOpen(false);
                            setNotificationsOpen((value) => !value);
                        }}
                        className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white"
                    >
                        <Bell className="h-[18px] w-[18px]" />
                        <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#C8372D] ring-2 ring-[#1F1B16]" />
                    </button>

                    {notificationsOpen && (
                        <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-2xl border border-[#3A3428] bg-[#262019] p-3 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#F5F1E8]">
                                    Notifications
                                </span>
                                <span className="rounded-full bg-[#9A6B0A]/20 px-2 py-0.5 text-[10px] font-semibold text-[#F4D58D]">
                                    0 new
                                </span>
                            </div>
                            <p className="mt-2 text-[11px] leading-relaxed text-[#A8A29E]">
                                You are all caught up. Budget alerts, bill
                                reminders and transfer updates will show up
                                here.
                            </p>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Open profile"
                    title="Profile"
                    onClick={openProfile}
                    className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white"
                >
                    {user?.avatarUrl ? (
                        <img
                            src={user.avatarUrl}
                            alt={displayName}
                            className="h-7 w-7 shrink-0 rounded-full border border-[#3A3428] object-cover"
                        />
                    ) : (
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#9A6B0A] text-[10px] font-bold text-white">
                            {initials}
                        </span>
                    )}
                </button>
            </div>

            {notificationsOpen && (
                <div
                    className="fixed inset-0 z-20"
                    aria-hidden="true"
                    onClick={() => setNotificationsOpen(false)}
                />
            )}

            {profileOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/30"
                        aria-hidden="true"
                        onClick={() => setProfileOpen(false)}
                    />

                    <aside className="slide-in-right fixed right-0 top-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-l border-[#EAE5DA] bg-white text-[#1C1917] shadow-[-20px_0_60px_rgba(28,25,23,0.18)]">
                        <div className="flex items-center justify-between border-b border-[#EFECE4] px-4 py-3">
                            <span className="text-xs font-semibold uppercase tracking-wide text-[#78716C]">
                                Profile
                            </span>
                            <button
                                type="button"
                                aria-label="Close profile"
                                onClick={() => setProfileOpen(false)}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#78716C] transition hover:bg-[#F4F1E9] hover:text-[#1C1917]"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="flex flex-col items-center px-6 py-8 text-center">
                            {user?.avatarUrl ? (
                                <img
                                    src={user.avatarUrl}
                                    alt={displayName}
                                    className="h-16 w-16 rounded-full border border-[#EAE5DA] object-cover"
                                />
                            ) : (
                                <span className="grid h-16 w-16 place-items-center rounded-full bg-[#9A6B0A] text-lg font-bold text-white">
                                    {initials}
                                </span>
                            )}
                            <div className="mt-3 text-sm font-semibold text-[#1C1917]">
                                {displayName}
                            </div>
                            {cleanUsername && (
                                <div className="text-[11px] text-[#78716C]">
                                    @{cleanUsername}
                                </div>
                            )}
                        </div>

                        <div className="mx-4 space-y-2 rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7] p-3 text-[11px]">
                            <div className="flex items-center justify-between">
                                <span className="text-[#78716C]">Username</span>
                                <span className="font-medium text-[#1C1917]">
                                    @{cleanUsername || "account"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[#78716C]">Status</span>
                                <span className="font-medium text-[#1B5E3A]">
                                    Signed in
                                </span>
                            </div>
                        </div>

                        <div className="mt-auto space-y-2 border-t border-[#EFECE4] p-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(false);
                                    navigate("/settings");
                                }}
                                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-[#EAE5DA] bg-white px-3 py-2.5 text-xs font-medium text-[#1C1917] transition hover:bg-[#FCFBF7]"
                            >
                                <Settings className="h-4 w-4 text-[#78716C]" />
                                Account settings
                            </button>
                            <button
                                type="button"
                                onClick={() => void handleLogout()}
                                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-[#C8372D] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#B02F26]"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign out
                            </button>
                        </div>
                    </aside>
                </>
            )}
        </header>
    );
};

export default TopNavbar;
