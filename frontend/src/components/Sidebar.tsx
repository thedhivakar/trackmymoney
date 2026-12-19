import React from "react";
import { useNavigate } from "react-router-dom";
import {
    CalendarClock,
    ChartPie,
    Home,
    Landmark,
    ReceiptText,
    Target,
    Users,
    Wallet,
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
}

const OverviewNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <Home className={className} />;

const TransactionsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <ReceiptText className={className} />;

const BudgetsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <Wallet className={className} />;

const BillsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <CalendarClock className={className} />;

const AccountsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <Landmark className={className} />;

const GoalsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <Target className={className} />;

const AdminUsersNavIcon: React.FC<{ className?: string }> = ({
    className = "h-[18px] w-[18px]",
}) => <Users className={className} />;

const DEFAULT_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "overview",
        label: "Overview",
        path: "/overview",
        sectionId: "overview",
        icon: <OverviewNavIcon className="h-[18px] w-[18px]" />,
    },
    {
        id: "transactions",
        label: "Transactions",
        path: "/transactions",
        sectionId: "transactions",
        icon: <TransactionsNavIcon className="h-[18px] w-[18px]" />,
    },
    {
        id: "budgets",
        label: "Budgets",
        path: "/budgets",
        sectionId: "budgets",
        icon: <BudgetsNavIcon className="h-[18px] w-[18px]" />,
    },
    {
        id: "bills",
        label: "Bills",
        path: "/bills",
        sectionId: "bills",
        icon: <BillsNavIcon className="h-[18px] w-[18px]" />,
    },
    {
        id: "goals",
        label: "Goals",
        path: "/goals",
        sectionId: "goals",
        icon: <GoalsNavIcon className="h-[18px] w-[18px]" />,
    },
    {
        id: "accounts",
        label: "Accounts",
        path: "/accounts",
        sectionId: "accounts",
        icon: <AccountsNavIcon className="h-[18px] w-[18px]" />,
    },
];

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "admin-users",
        label: "Users",
        path: "/admin/users",
        sectionId: "admin-users",
        icon: <AdminUsersNavIcon className="h-[18px] w-[18px]" />,
    },
];

export const Sidebar: React.FC<SidebarProps> = ({
    brandName = "Track My Money",
    logoIcon,
    showLogoSubtitle = false,
    navItems = DEFAULT_NAV_ITEMS,
    activePath = "/overview",
    activeNav,
    user,
    onCloseMobile,
    onNavigate,
    onSelectNav,
}) => {
    const navigate = useNavigate();
    const isAdmin = user?.role === "admin";
    const resolvedNavItems = isAdmin ? ADMIN_NAV_ITEMS : navItems;

    const reportsNavItem: SidebarNavItem = {
        id: "reports",
        label: "Reports",
        path: "/reports",
        sectionId: "reports",
        icon: <ChartPie className="h-[18px] w-[18px]" />,
    };

    const mobileNavItems = isAdmin
        ? resolvedNavItems
        : [...resolvedNavItems, reportsNavItem];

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

    const renderNavItem = (item: SidebarNavItem, isMobile = false) => {
        const isActive = activeNav
            ? activeNav === item.sectionId
            : activePath === item.path;

        return (
            <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => handleItemClick(item)}
                className={`group flex cursor-pointer flex-col items-center justify-center gap-1 py-0.5 transition ${
                    isMobile ? "min-w-[60px] shrink-0 px-1" : "w-full"
                }`}
            >
                <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition [&_svg]:h-[18px] [&_svg]:w-[18px] ${
                        isActive
                            ? "bg-[#9A6B0A] text-white shadow-[0_6px_16px_rgba(154,107,10,0.3)] [&_svg]:fill-none [&_svg]:stroke-white [&_svg]:stroke-[2.2]"
                            : "bg-white/5 text-[#A8A29E] group-hover:bg-white/10 group-hover:text-white"
                    }`}
                >
                    {item.icon}
                </span>
                <span
                    className={`w-full truncate text-center text-[9.5px] leading-tight tracking-tight transition ${
                        isActive
                            ? "font-semibold text-white"
                            : "font-medium text-[#A8A29E] group-hover:text-white"
                    }`}
                >
                    {item.label}
                </span>
            </button>
        );
    };

    return (
        <>
            {/* Desktop Left Sidebar */}
            <div className="hidden h-full lg:block">
                <aside className="font-inter flex h-full w-16 shrink-0 flex-col border-r border-[#3A3428] bg-[#1F1B16] text-[#E7E1D4]">
                    <div
                        className="flex h-12 shrink-0 items-center justify-center border-b border-[#3A3428]"
                        title={brandName}
                    >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#9A6B0A] text-sm font-bold text-white shadow-[0_6px_16px_rgba(154,107,10,0.3)]">
                            {logoIcon ?? "₹"}
                        </span>
                        {showLogoSubtitle && null}
                    </div>

                    <nav
                        aria-label="Primary navigation"
                        className="min-h-0 flex-1 space-y-2 overflow-y-auto px-1 py-3"
                    >
                        {resolvedNavItems.map((item) => renderNavItem(item))}
                    </nav>

                    {!isAdmin && (
                        <div className="shrink-0 border-t border-[#3A3428] px-1 py-2.5">
                            {renderNavItem(reportsNavItem)}
                        </div>
                    )}
                </aside>
            </div>

            {/* Mobile & Tablet Bottom Bar */}
            <nav
                aria-label="Bottom navigation"
                className="font-inter fixed inset-x-0 bottom-0 z-40 border-t border-[#3A3428] bg-[#1F1B16] pb-[env(safe-area-inset-bottom)] text-[#E7E1D4] lg:hidden"
            >
                <div className="no-scrollbar flex items-center justify-around gap-1 overflow-x-auto px-2 py-2">
                    {mobileNavItems.map((item) => renderNavItem(item, true))}
                </div>
            </nav>
        </>
    );
};

export default Sidebar;