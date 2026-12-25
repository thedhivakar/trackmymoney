import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bell,
    CalendarDays,
    ChartNoAxesCombined,
    ChevronDown,
    HandCoins,
    Home,
    Landmark,
    ReceiptText,
    Repeat,
    Search,
    Target,
    Users,
    Wallet,
    UserRound,
} from "lucide-react";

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

    // Optional navbar actions
    onSearch?: () => void;
    onCalendar?: () => void;
    onNotifications?: () => void;
    onProfile?: () => void;
}

const iconClass = "h-[17px] w-[17px] shrink-0";

const DEFAULT_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "overview",
        label: "Overview",
        path: "/overview",
        sectionId: "overview",
        icon: <Home className={iconClass} />,
    },
    {
        id: "transactions",
        label: "Transactions",
        path: "/transactions",
        sectionId: "transactions",
        icon: <ReceiptText className={iconClass} />,
    },
    {
        id: "budgets",
        label: "Budgets",
        path: "/budgets",
        sectionId: "budgets",
        icon: <Wallet className={iconClass} />,
    },
    {
        id: "goals",
        label: "Goals",
        path: "/goals",
        sectionId: "goals",
        icon: <Target className={iconClass} />,
    },
    {
        id: "accounts",
        label: "Accounts",
        path: "/accounts",
        sectionId: "accounts",
        icon: <Landmark className={iconClass} />,
    },
];

const MORE_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "bills",
        label: "Recurring",
        path: "/bills",
        icon: <Repeat className={iconClass} />,
    },
    {
        id: "loans",
        label: "Loans",
        path: "/loans",
        icon: <HandCoins className={iconClass} />,
    },
    {
        id: "reports",
        label: "Reports",
        path: "/reports",
        sectionId: "reports",
        icon: <ChartNoAxesCombined className={iconClass} />,
    },
];

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "admin-users",
        label: "Users",
        path: "/admin/users",
        sectionId: "admin-users",
        icon: <Users className={iconClass} />,
    },
];

export const Sidebar: React.FC<SidebarProps> = ({
    brandName = "TrackMyMoney",
    logoIcon,
    showLogoSubtitle = false,
    navItems = DEFAULT_NAV_ITEMS,
    activePath = "/overview",
    activeNav,
    user,
    onCloseMobile,
    onNavigate,
    onSelectNav,
    onSearch,
    onCalendar,
    onNotifications,
    onProfile,
}) => {
    const navigate = useNavigate();
    const [moreOpen, setMoreOpen] = useState(false);
    const moreRef = useRef<HTMLDivElement>(null);

    const isAdmin = user?.role === "admin";
    const primaryNavItems = isAdmin ? ADMIN_NAV_ITEMS : navItems;
    const secondaryNavItems = isAdmin ? [] : MORE_NAV_ITEMS;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
                setMoreOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const isItemActive = (item: SidebarNavItem) =>
        activeNav && item.sectionId
            ? activeNav === item.sectionId
            : activePath === item.path;

    const isMoreActive = secondaryNavItems.some(isItemActive);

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

        setMoreOpen(false);
        onCloseMobile?.();
    };

    const renderNavItem = (item: SidebarNavItem) => {
        const isActive = isItemActive(item);

        return (
            <button
                key={item.id}
                type="button"
                title={item.label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleItemClick(item)}
                className={`
                    group relative flex h-10 shrink-0 items-center justify-center
                    gap-2 rounded-xl px-3.5 text-[13px] font-medium
                    transition-all duration-200
                    ${
                        isActive
                            ? "bg-[#F8F3E7] text-[#926B17]"
                            : "text-[#77746D] hover:bg-[#F7F6F2] hover:text-[#292821]"
                    }
                `}
            >
                <span
                    className={`
                        transition-colors
                        ${isActive ? "text-[#A87913]" : "text-[#89867F] group-hover:text-[#49463E]"}
                    `}
                >
                    {item.icon}
                </span>

                <span className="whitespace-nowrap">{item.label}</span>

                {isActive && (
                    <span className="absolute bottom-0 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-[#A87913]" />
                )}
            </button>
        );
    };

    const renderUtilityButton = (
        label: string,
        icon: React.ReactNode,
        onClick?: () => void,
        extra?: React.ReactNode
    ) => {
        if (!onClick) return null;

        return (
            <button
                type="button"
                title={label}
                aria-label={label}
                onClick={onClick}
                className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#77746D] transition hover:bg-[#F7F6F2] hover:text-[#292821]"
            >
                {icon}
                {extra}
            </button>
        );
    };

    return (
        <header className="font-inter sticky top-0 z-50 w-full border-b border-[#EAE8E1] bg-white">
            <div className="flex h-[68px] w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-7">

                {/* Brand */}
                <button
                    type="button"
                    onClick={() => navigate("/overview")}
                    className="flex shrink-0 items-center gap-2.5 text-left"
                    title={brandName}
                >
                    <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-[#A87913] text-white shadow-sm">
                        {logoIcon ?? (
                            <span className="text-[19px] font-bold">₹</span>
                        )}
                    </span>

                    <span className="flex flex-col">
                        <span className="whitespace-nowrap text-[16px] font-bold tracking-[-0.5px] text-[#24231F]">
                            {brandName}
                        </span>

                        {showLogoSubtitle && (
                            <span className="text-[9px] font-medium uppercase tracking-[1.2px] text-[#99958B]">
                                Personal Finance
                            </span>
                        )}
                    </span>
                </button>

                {/* Main Navigation */}
                <nav
                    aria-label="Primary navigation"
                    className="flex min-w-0 items-center gap-1"
                >
                    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
                        {primaryNavItems.map(renderNavItem)}
                    </div>

                    {/* More Dropdown */}
                    {secondaryNavItems.length > 0 && (
                        <div ref={moreRef} className="relative shrink-0">
                            <button
                                type="button"
                                aria-expanded={moreOpen}
                                aria-haspopup="menu"
                                onClick={() => setMoreOpen((prev) => !prev)}
                                className={`
                                    group relative flex h-10 items-center gap-1.5 rounded-xl px-3.5
                                    text-[13px] font-medium transition-all duration-200
                                    ${
                                        isMoreActive || moreOpen
                                            ? "bg-[#F8F3E7] text-[#926B17]"
                                            : "text-[#77746D] hover:bg-[#F7F6F2] hover:text-[#292821]"
                                    }
                                `}
                            >
                                <span className="whitespace-nowrap">More</span>
                                <ChevronDown
                                    className={`h-4 w-4 transition-transform duration-200 ${
                                        moreOpen ? "rotate-180" : ""
                                    }`}
                                />
                                {isMoreActive && (
                                    <span className="absolute bottom-0 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-[#A87913]" />
                                )}
                            </button>

                            {moreOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-48 rounded-2xl border border-[#EAE8E1] bg-white p-1.5 shadow-lg"
                                >
                                    {secondaryNavItems.map((item) => {
                                        const isActive = isItemActive(item);
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                role="menuitem"
                                                onClick={() => handleItemClick(item)}
                                                className={`
                                                    flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5
                                                    text-left text-[13px] font-medium transition-colors
                                                    ${
                                                        isActive
                                                            ? "bg-[#F8F3E7] text-[#926B17]"
                                                            : "text-[#56534B] hover:bg-[#F7F6F2] hover:text-[#24231F]"
                                                    }
                                                `}
                                            >
                                                <span
                                                    className={
                                                        isActive ? "text-[#A87913]" : "text-[#89867F]"
                                                    }
                                                >
                                                    {item.icon}
                                                </span>
                                                <span>{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </nav>

                {/* Utility Actions */}
                <div className="flex shrink-0 items-center gap-1 border-l border-[#ECEAE4] pl-3">
                    {renderUtilityButton(
                        "Search",
                        <Search className="h-[19px] w-[19px]" />,
                        onSearch
                    )}

                    {renderUtilityButton(
                        "Calendar",
                        <CalendarDays className="h-[19px] w-[19px]" />,
                        onCalendar
                    )}

                    {renderUtilityButton(
                        "Notifications",
                        <Bell className="h-[19px] w-[19px]" />,
                        onNotifications,
                        <span className="absolute right-[5px] top-[4px] grid h-[17px] min-w-[17px] place-items-center rounded-full border-2 border-white bg-[#C94B40] px-1 text-[9px] font-semibold text-white">
                            3
                        </span>
                    )}

                    {onProfile && (
                        <button
                            type="button"
                            title="Profile"
                            aria-label="Profile"
                            onClick={onProfile}
                            className="ml-1 grid h-[36px] w-[36px] shrink-0 place-items-center rounded-full border border-[#E5E2DA] bg-[#F6F5F1] text-[13px] font-semibold text-[#56534B] transition hover:bg-[#EDEBE4]"
                        >
                            {user ? (
                                user.name?.charAt(0)?.toUpperCase() ?? "U"
                            ) : (
                                <UserRound className="h-[18px] w-[18px]" />
                            )}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Sidebar;