import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Activity,
    Bell,
    CalendarDays,
    ChevronDown,
    Fuel,
    Menu,
    PanelsTopLeft,
    Search,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";
import type { AuthUser } from "../types/finance";
import { ProfilePanel } from "./ProfilePanel";

const SPACE_LINKS = [
    {
        path: "/personal",
        label: "Personal Tracker",
        hint: "Petrol, cab, haircut & more",
        icon: Fuel,
    },
    {
        path: "/calendar",
        label: "Personal Calendar",
        hint: "Petrol, cab, food and daily spends",
        icon: CalendarDays,
    },
] as const;

const ADMIN_SPACE_LINKS = [
    {
        path: "/admin",
        label: "Admin console",
        hint: "Platform overview and health",
        icon: ShieldCheck,
    },
    {
        path: "/admin/users",
        label: "Users",
        hint: "Accounts, roles and activity",
        icon: Users,
    },
    {
        path: "/admin/activity",
        label: "Activity",
        hint: "Signups and transaction trends",
        icon: Activity,
    },
] as const;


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
    const location = useLocation();
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [spaceOpen, setSpaceOpen] = useState(false);

    const displayName =
        user?.name?.trim() || user?.username?.trim() || "Account";
    const initials = getInitials(user);

    useEffect(() => {
        if (!profileOpen && !spaceOpen && !notificationsOpen) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setProfileOpen(false);
                setSpaceOpen(false);
                setNotificationsOpen(false);
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [profileOpen, spaceOpen, notificationsOpen]);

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

    const handleNavigate = (path: string) => {
        setProfileOpen(false);
        setSpaceOpen(false);
        navigate(path);
    };

    const openProfile = () => {
        setNotificationsOpen(false);
        setSpaceOpen(false);
        setProfileOpen(true);
    };

    const toggleSpace = () => {
        setNotificationsOpen(false);
        setProfileOpen(false);
        setSpaceOpen((value) => !value);
    };

    const handleSpaceNavigate = (path: string) => {
        setSpaceOpen(false);
        navigate(path);
    };

    const hasSearch = searchQuery.length > 0;
    const isAdmin = user?.role === "admin";
    const spaceLinks = isAdmin ? ADMIN_SPACE_LINKS : SPACE_LINKS;

    return (
        <header className="app-topbar relative z-[45] flex h-12 shrink-0 items-center gap-3 border-b border-[#3A3428] bg-[#1F1B16] px-3 text-[#E7E1D4] sm:px-4">
            <button
                type="button"
                aria-label="Open navigation menu"
                onClick={onOpenMobileSidebar}
                className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white lg:hidden"
            >
                <Menu className="h-4 w-4" />
            </button>

            {!isAdmin && (
                <div className="relative">
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={spaceOpen}
                        title="My Space"
                        onClick={toggleSpace}
                        className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition ${
                            spaceOpen
                                ? "border-[#9A6B0A]/50 bg-white/10 text-white"
                                : "border-[#3A3428] bg-white/5 text-[#E7E1D4] hover:bg-white/10 hover:text-white"
                        }`}
                    >
                        <PanelsTopLeft className="h-4 w-4 text-[#F4D58D]" />
                        <span className="hidden sm:inline">My Space</span>
                        <ChevronDown
                            className={`h-3.5 w-3.5 text-[#A8A29E] transition-transform ${
                                spaceOpen ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {spaceOpen && (
                        <div
                            role="menu"
                            aria-label="My Space"
                            className="absolute left-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-[#3A3428] bg-[#262019] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
                        >
                            <p className="px-2.5 pb-1.5 pt-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8C8475]">
                                My Space
                            </p>
                            {spaceLinks.map((link) => {
                                const Icon = link.icon;
                                const active = location.pathname.startsWith(
                                    link.path
                                );

                                return (
                                    <button
                                        key={link.path}
                                        type="button"
                                        role="menuitem"
                                        onClick={() =>
                                            handleSpaceNavigate(link.path)
                                        }
                                        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                                            active
                                                ? "bg-white/10"
                                                : "hover:bg-white/5"
                                        }`}
                                    >
                                        <span
                                            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                                                active
                                                    ? "bg-[#9A6B0A] text-white"
                                                    : "bg-white/5 text-[#D6D0C4]"
                                            }`}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span
                                                className={`block text-xs font-semibold ${
                                                    active
                                                        ? "text-white"
                                                        : "text-[#F5F1E8]"
                                                }`}
                                            >
                                                {link.label}
                                            </span>
                                            <span className="block truncate text-[10.5px] text-[#A8A29E]">
                                                {link.hint}
                                            </span>
                                        </span>
                                        {active && (
                                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F4D58D]" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            <div className="ml-auto flex min-w-0 items-center gap-0.5">
                {!isAdmin && (
                    <div className="group relative flex h-9 min-w-0 items-center">
                        <Search className="pointer-events-none absolute left-2.5 z-10 h-4 w-4 text-[#A8A29E]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(event) =>
                                onSearchChange(event.target.value)
                            }
                            onKeyDown={handleSearchKeyDown}
                            placeholder="Search transactions"
                            aria-label="Search transactions"
                            className={`h-9 rounded-full bg-transparent text-xs text-[#F5F1E8] outline-none transition-all duration-300 ease-out placeholder:text-transparent group-hover:placeholder:text-[#8C8475] group-focus-within:placeholder:text-[#8C8475] ${
                                hasSearch
                                    ? "w-32 pl-8 pr-2 sm:w-56"
                                    : "w-9 pl-8 pr-0 group-hover:w-32 group-hover:pr-2 group-focus-within:w-32 group-focus-within:pr-2 sm:group-hover:w-56 sm:group-focus-within:w-56"
                            }`}
                        />
                    </div>
                )}

                <button
                    type="button"
                    aria-label="Notifications"
                    title="Notifications"
                    aria-expanded={notificationsOpen}
                    onClick={() => {
                        setProfileOpen(false);
                        setSpaceOpen(false);
                        setNotificationsOpen((value) => !value);
                    }}
                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white"
                >
                    <Bell className="h-[18px] w-[18px]" />
                </button>

                <button
                    type="button"
                    aria-label="Open profile"
                    title="Profile"
                    onClick={openProfile}
                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-[#A8A29E] transition hover:bg-white/10 hover:text-white"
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

            {spaceOpen && (
                <div
                    className="fixed inset-0 z-20"
                    aria-hidden="true"
                    onClick={() => setSpaceOpen(false)}
                />
            )}

            {notificationsOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px]"
                        aria-hidden="true"
                        onClick={() => setNotificationsOpen(false)}
                    />
                    <aside className="slide-in-right fixed right-0 top-0 z-50 flex h-full w-[22rem] max-w-[88vw] flex-col overflow-hidden border-l border-[#EAE5DA] bg-[#FCFBF7] text-[#1C1917] shadow-[-24px_0_60px_rgba(28,25,23,0.22)]">
                        <div className="flex items-center justify-between border-b border-[#EAE5DA] bg-white px-5 py-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A6B0A]">
                                    Notifications
                                </p>
                                <h2 className="mt-1 text-base font-bold tracking-tight text-[#1C1917]">
                                    All caught up
                                </h2>
                            </div>
                            <button
                                type="button"
                                aria-label="Close notifications"
                                onClick={() => setNotificationsOpen(false)}
                                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-5 py-5">
                            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                                <div className="flex items-start gap-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                        <Bell className="h-4 w-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#1C1917]">
                                            No new notifications
                                        </p>
                                        <p className="mt-1 text-[11.5px] leading-relaxed text-[#78716C]">
                                            {isAdmin
                                                ? "Platform alerts, new signups, and system notices will appear here."
                                                : "Budget alerts, bill reminders, and transfer updates will appear here."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </>
            )}

            {profileOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px]"
                        aria-hidden="true"
                        onClick={() => setProfileOpen(false)}
                    />

                    <ProfilePanel
                        user={user}
                        initials={initials}
                        onClose={() => setProfileOpen(false)}
                        onLogout={handleLogout}
                        onNavigate={handleNavigate}
                    />
                </>
            )}
        </header>
    );
};

export default TopNavbar;
