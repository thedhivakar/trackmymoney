import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthUser, NavSectionId } from "../types/finance";

export interface SidebarNavItem {
    id: string;
    label: string;
    path?: string;
    sectionId?: NavSectionId;
    icon?: React.ReactNode;
}

export interface SidebarProps {
    brandName?: string;
    logoIcon?: React.ReactNode;
    showLogoSubtitle?: boolean;
    navItems?: SidebarNavItem[];
    activePath?: string;
    activeNav?: NavSectionId;
    user?: AuthUser | null;
    mobileOpen?: boolean;
    onCloseMobile?: () => void;
    onNavigate?: (path: string) => void;
    onSelectNav?: (id: NavSectionId) => void;
    onLogout?: () => Promise<void> | void;
}

const OverviewNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
);

const TransactionsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <path d="M7 10h14l-4-4" />
        <path d="M17 14H3l4 4" />
    </svg>
);

const ReportsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <path d="M3 3v18h18" />
        <path d="M18 17V9" />
        <path d="M13 17V5" />
        <path d="M8 17v-3" />
    </svg>
);

const GoalsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" />
    </svg>
);

const SettingsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
);

const LogoutIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
);

const DEFAULT_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "overview",
        label: "Overview",
        path: "/overview",
        sectionId: "overview",
        icon: <OverviewNavIcon className="h-4 w-4" />,
    },
    {
        id: "transactions",
        label: "Transactions",
        path: "/transactions",
        sectionId: "transactions",
        icon: <TransactionsNavIcon className="h-4 w-4" />,
    },
    {
        id: "reports",
        label: "Reports",
        path: "/reports",
        sectionId: "reports",
        icon: <ReportsNavIcon className="h-4 w-4" />,
    },
    {
        id: "goals",
        label: "Goals",
        path: "/goals",
        sectionId: "goals",
        icon: <GoalsNavIcon className="h-4 w-4" />,
    },
    {
        id: "settings",
        label: "Settings",
        path: "/settings",
        sectionId: "settings",
        icon: <SettingsNavIcon className="h-4 w-4" />,
    },
];

const getUserInitials = (name?: string, username?: string): string => {
    const trimmedName = name?.trim();
    if (trimmedName) {
        const parts = trimmedName.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return trimmedName.slice(0, 2).toUpperCase();
    }

    const trimmedUsername = username?.trim().replace(/^@/, "");
    if (trimmedUsername) {
        return trimmedUsername.slice(0, 2).toUpperCase();
    }

    return "AC";
};

export const Sidebar: React.FC<SidebarProps> = ({
    brandName = "Track My Money",
    logoIcon,
    showLogoSubtitle = false,
    navItems = DEFAULT_NAV_ITEMS,
    activePath = "/overview",
    activeNav,
    user,
    mobileOpen = false,
    onCloseMobile,
    onNavigate,
    onSelectNav,
    onLogout,
}) => {
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);

    const displayName = user?.name?.trim() || user?.username?.trim() || "Account";
    const cleanUsername = user?.username?.trim().replace(/^@/, "") || "";
    const initials = getUserInitials(user?.name, user?.username);

    const handleItemClick = (item: SidebarNavItem) => {
        if (onSelectNav && item.sectionId) {
            onSelectNav(item.sectionId);
        } else if (item.path) {
            if (onNavigate) {
                onNavigate(item.path);
            } else {
                navigate(item.path);
            }
        }
        onCloseMobile?.();
    };

    const handleLogoutClick = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        try {
            await onLogout?.();
        } finally {
            setLoggingOut(false);
        }
    };

    const sidebarContent = (
        <aside className="font-inter flex h-full w-64 shrink-0 flex-col justify-between border-r border-[#EAE5DA] bg-[#FCFBF7] px-4 py-5 text-[#1d1809]">
            <div>
                <div className="mb-6 flex items-center gap-2.5 px-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#9A6B0A] text-sm font-bold text-white shadow-[0_6px_16px_rgba(154,107,10,0.2)]">
                        {logoIcon ?? "₹"}
                    </span>
                    <span className="truncate text-sm font-bold tracking-tight text-[#1d1809]">
                        {brandName}
                    </span>
                    {showLogoSubtitle && null}
                </div>

                <nav aria-label="Primary navigation" className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = activeNav
                            ? activeNav === item.sectionId
                            : activePath === item.path;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleItemClick(item)}
                                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition ${isActive
                                    ? "bg-[#FDF3D7] font-semibold text-[#9A6B0A]"
                                    : "font-medium text-[#70674f] hover:bg-[#FAF7F0] hover:text-[#1d1809]"
                                    }`}
                            >
                                {item.icon && (
                                    <span className="shrink-0">{item.icon}</span>
                                )}
                                <span className="truncate">{item.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="border-t border-[#EFECE4] pt-3.5">
                <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex min-w-0 items-center gap-2.5">
                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt={displayName}
                                className="h-8 w-8 shrink-0 rounded-full border border-[#EAE5DA] object-cover"
                            />
                        ) : (
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#9A6B0A] text-[11px] font-bold text-white">
                                {initials}
                            </span>
                        )}
                        <div className="min-w-0 leading-tight">
                            <div className="truncate text-xs font-semibold text-[#1d1809]">
                                {displayName}
                            </div>
                            {cleanUsername && (
                                <div className="truncate text-[11px] text-[#70674f]">
                                    @{cleanUsername}
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={loggingOut}
                        onClick={handleLogoutClick}
                        aria-label={loggingOut ? "Logging out" : "Log out"}
                        title={loggingOut ? "Logging out..." : "Log out"}
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-xl text-[#C8372D] transition hover:bg-[#FCEAEA] disabled:opacity-50"
                    >
                        <LogoutIcon className="h-4 w-4 text-[#C8372D]" />
                    </button>
                </div>
            </div>
        </aside>
    );

    return (
        <>
            <div className="hidden lg:block">{sidebarContent}</div>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
                        onClick={onCloseMobile}
                    />
                    <div className="relative z-10 h-full">{sidebarContent}</div>
                </div>
            )}
        </>
    );
};

export default Sidebar;