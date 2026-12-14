import React from "react";
import { useNavigate } from "react-router-dom";
import {
    Activity,
    CalendarClock,
    ChartPie,
    Landmark,
    LayoutDashboard,
    MessagesSquare,
    ReceiptText,
    Settings,
    ShieldCheck,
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
    className = "h-4 w-4",
}) => <LayoutDashboard className={className} />;

const TransactionsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <ReceiptText className={className} />;

const ReportsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <ChartPie className={className} />;

const BudgetsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <Wallet className={className} />;

const BillsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <CalendarClock className={className} />;

const AccountsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <Landmark className={className} />;

const GoalsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <Target className={className} />;

const WhatsAppNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <MessagesSquare className={className} />;

const AdminNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <ShieldCheck className={className} />;

const AdminUsersNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <Users className={className} />;

const AdminActivityNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <Activity className={className} />;

const AdminSettingsNavIcon: React.FC<{ className?: string }> = ({
    className = "h-4 w-4",
}) => <Settings className={className} />;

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
        id: "budgets",
        label: "Budgets",
        path: "/budgets",
        sectionId: "budgets",
        icon: <BudgetsNavIcon className="h-4 w-4" />,
    },
    {
        id: "bills",
        label: "Bills",
        path: "/bills",
        sectionId: "bills",
        icon: <BillsNavIcon className="h-4 w-4" />,
    },
    {
        id: "goals",
        label: "Goals",
        path: "/goals",
        sectionId: "goals",
        icon: <GoalsNavIcon className="h-4 w-4" />,
    },
    {
        id: "whatsapp",
        label: "WhatsApp",
        path: "/whatsapp",
        sectionId: "whatsapp",
        icon: <WhatsAppNavIcon className="h-4 w-4" />,
    },
    {
        id: "reports",
        label: "Reports",
        path: "/reports",
        sectionId: "reports",
        icon: <ReportsNavIcon className="h-4 w-4" />,
    },
    {
        id: "accounts",
        label: "Accounts",
        path: "/accounts",
        sectionId: "accounts",
        icon: <AccountsNavIcon className="h-4 w-4" />,
    },
];

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
    {
        id: "admin",
        label: "Console",
        path: "/admin",
        sectionId: "admin",
        icon: <AdminNavIcon className="h-4 w-4" />,
    },
    {
        id: "admin-users",
        label: "Users",
        path: "/admin/users",
        sectionId: "admin-users",
        icon: <AdminUsersNavIcon className="h-4 w-4" />,
    },
    {
        id: "admin-activity",
        label: "Activity",
        path: "/admin/activity",
        sectionId: "admin-activity",
        icon: <AdminActivityNavIcon className="h-4 w-4" />,
    },
    {
        id: "admin-settings",
        label: "Settings",
        path: "/admin/settings",
        sectionId: "admin-settings",
        icon: <AdminSettingsNavIcon className="h-4 w-4" />,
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
    mobileOpen = false,
    onCloseMobile,
    onNavigate,
    onSelectNav,
}) => {
    const navigate = useNavigate();
    const isAdmin = user?.role === "admin";
    const resolvedNavItems = isAdmin ? ADMIN_NAV_ITEMS : navItems;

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

    const renderNavItem = (item: SidebarNavItem) => {
        const isActive = activeNav
            ? activeNav === item.sectionId
            : activePath === item.path;

        return (
            <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => handleItemClick(item)}
                className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 transition ${
                    isActive
                        ? "bg-white/10 font-semibold text-white ring-1 ring-white/10"
                        : "font-medium text-[#A8A29E] hover:bg-white/5 hover:text-white"
                }`}
            >
                {item.icon && (
                    <span className="shrink-0 [&_svg]:h-[18px] [&_svg]:w-[18px]">
                        {item.icon}
                    </span>
                )}
                <span className="w-full whitespace-nowrap text-center text-[9px] leading-tight tracking-tight">
                    {item.label}
                </span>
            </button>
        );
    };

    const footerId = isAdmin ? "admin-settings" : "reports";
    const footerItem = resolvedNavItems.find((item) => item.id === footerId);
    const primaryNavItems = resolvedNavItems.filter(
        (item) => item.id !== footerId
    );

    const sidebarContent = (
        <aside className="font-inter flex h-full w-[72px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[#3A3428] bg-[#1F1B16] text-[#E7E1D4]">
            <div>
                <div
                    className="flex h-12 items-center justify-center border-b border-[#3A3428]"
                    title={brandName}
                >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#9A6B0A] text-sm font-bold text-white shadow-[0_6px_16px_rgba(154,107,10,0.3)]">
                        {logoIcon ?? "₹"}
                    </span>
                    {showLogoSubtitle && null}
                </div>

                <nav
                    aria-label="Primary navigation"
                    className="space-y-1 px-1 py-3"
                >
                    {primaryNavItems.map(renderNavItem)}
                </nav>
            </div>

            {footerItem && (
                <div className="border-t border-[#3A3428] px-1 py-3">
                    {renderNavItem(footerItem)}
                </div>
            )}
        </aside>
    );

    return (
        <>
            <div className="hidden h-full lg:block">{sidebarContent}</div>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
                        onClick={onCloseMobile}
                    />
                    <div className="relative z-10 h-full">{sidebarContent}</div>
                </div>
            )}
        </>
    );
};

export default Sidebar;
