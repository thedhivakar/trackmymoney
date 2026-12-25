import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Activity,
    Banknote,
    Bell,
    CalendarClock,
    CalendarDays,
    ChartNoAxesCombined,
    ChevronDown,
    ChevronRight,
    Compass,
    Download,
    Home,
    Landmark,
    ReceiptText,
    Repeat2,
    Search,
    ShieldCheck,
    Target,
    TrendingUp,
    Users,
    Wallet,
    X,
} from "lucide-react";
import type { AuthUser, Transaction } from "../types/finance";
import { ProfilePanel } from "./ProfilePanel";
import {
    DEFAULT_BUDGETS_STORAGE_KEY,
    formatSpacedINR,
    getBudgetProgress,
    getMonthlySpendingByCategory,
    loadBudgets,
} from "./budgets/budgetsUtils";
import {
    DEFAULT_BILLS_STORAGE_KEY,
    formatFrequency,
    getBillStatus,
    loadManualBills,
} from "./bills/billsUtils";

export interface TopNavbarProps {
    user?: AuthUser | null;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onLogout: () => void | Promise<void>;
    onStartTour?: () => void;
    transactions?: Transaction[];
}

type BudgetAlert = { id: string; category: string; spent: number; limit: number; percent: number; status: "warning" | "over" };
type BillReminder = { id: string; title: string; amount: number; nextDue: string; frequency: string; status: "overdue" | "due-soon" };

const getInitials = (user?: AuthUser | null): string => {
    const name = user?.name?.trim();
    if (name) return name[0].toUpperCase();
    const username = user?.username?.trim().replace(/^@/, "");
    if (username) return username[0].toUpperCase();
    return "U";
};

const formatDueLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    const now = new Date();
    const startNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const diffDays = Math.round((startDate - startNow) / 86_400_000);
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    if (diffDays < 0) return `${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? "" : "s"} overdue`;
    return `Due in ${diffDays} days`;
};

export const TopNavbar: React.FC<TopNavbarProps> = ({ user, searchQuery, onSearchChange, onLogout, onStartTour, transactions = [] }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const [notifTick, setNotifTick] = useState(0);
    const moreRef = useRef<HTMLDivElement>(null);

    const displayName = user?.name?.trim() || user?.username?.trim() || "Account";
    const initials = getInitials(user);
    const isAdmin = user?.role === "admin";

    const primaryLinks = isAdmin
        ? [
              { path: "/admin", label: "Admin", icon: ShieldCheck },
              { path: "/admin/users", label: "Users", icon: Users },
              { path: "/admin/activity", label: "Activity", icon: Activity },
          ]
        : [
              { path: "/overview", label: "Overview", icon: Home },
              { path: "/transactions", label: "Transactions", icon: ReceiptText },
              { path: "/budgets", label: "Budgets", icon: Wallet },
              { path: "/accounts", label: "Accounts", icon: Landmark },
              { path: "/reports", label: "Reports", icon: ChartNoAxesCombined },
              
          ];

    const moreLinks = isAdmin
        ? []
        : [
              { path: "/bills", label: "Recurring Expenses", icon: Repeat2 },
              { path: "/loans", label: "Loans & EMI", icon: Banknote },
              { path: "/goals", label: "Goals", icon: Target },
          ];

    const mobileLinks = [...primaryLinks, ...moreLinks];
    const hasSearch = searchQuery.length > 0;

    const isPathActive = (path: string) =>
        location.pathname === path || (path !== "/overview" && location.pathname.startsWith(`${path}/`));

    const isMoreActive = moreLinks.some((link) => isPathActive(link.path));

    useEffect(() => {
        if (!profileOpen && !notificationsOpen && !moreOpen) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setProfileOpen(false);
                setNotificationsOpen(false);
                setMoreOpen(false);
            }
        };
        const handleOutsideClick = (event: MouseEvent) => {
            if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
                setMoreOpen(false);
            }
        };
        window.addEventListener("keydown", handleKey);
        document.addEventListener("mousedown", handleOutsideClick);
        return () => {
            window.removeEventListener("keydown", handleKey);
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [profileOpen, notificationsOpen, moreOpen]);

    useEffect(() => {
        if (notificationsOpen) setNotifTick((t) => t + 1);
    }, [notificationsOpen]);

    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (!e.key || e.key.includes("budget") || e.key.includes("bill")) setNotifTick((t) => t + 1);
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const { budgetAlerts, billReminders } = useMemo(() => {
        if (isAdmin) return { budgetAlerts: [] as BudgetAlert[], billReminders: [] as BillReminder[] };
        void notifTick;
        const budgets = loadBudgets(DEFAULT_BUDGETS_STORAGE_KEY);
        const spending = getMonthlySpendingByCategory(transactions);
        const budgetAlerts: BudgetAlert[] = budgets
            .map((budget) => {
                const spent = spending.get(budget.category) ?? 0;
                const progress = getBudgetProgress(budget, spent);
                return { id: budget.id, category: budget.category, spent, limit: budget.limit, percent: progress.percent, status: progress.status as "warning" | "over" };
            })
            .filter((b) => b.status === "warning" || b.status === "over")
            .sort((a, b) => (a.status === b.status ? b.percent - a.percent : a.status === "over" ? -1 : 1));
        const bills = loadManualBills(DEFAULT_BILLS_STORAGE_KEY);
        const billReminders: BillReminder[] = bills
            .map((bill) => ({ bill, status: getBillStatus(bill) }))
            .filter((x) => x.status === "overdue" || x.status === "due-soon")
            .map(({ bill, status }) => ({ id: bill.id, title: bill.title, amount: bill.amount, nextDue: bill.nextDue, frequency: formatFrequency(bill.frequency), status: status as "overdue" | "due-soon" }))
            .sort((a, b) => {
                if (a.status !== b.status) return a.status === "overdue" ? -1 : 1;
                return (a.nextDue || "").localeCompare(b.nextDue || "");
            });
        return { budgetAlerts, billReminders };
    }, [transactions, isAdmin, notifTick]);

    const notificationCount = budgetAlerts.length + billReminders.length;

    const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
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
        setMoreOpen(false);
        await onLogout();
    };

    const handleNavigate = (path: string) => {
        setProfileOpen(false);
        setNotificationsOpen(false);
        setMoreOpen(false);
        navigate(path);
    };

    const openProfile = () => {
        setNotificationsOpen(false);
        setMoreOpen(false);
        setProfileOpen(true);
    };

    const iconButtonClass =
        "grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl text-[#78716C] transition-all duration-200 hover:bg-[#F5F2EB] hover:text-[#9A6B0A] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35]";

    return (
        <header className="app-topbar relative z-[45] h-14 shrink-0 border-b border-[#EAE5DA] bg-[#FCFBF7] text-[#1C1917] shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
            <div className="mx-auto flex h-full w-full max-w-[1720px] items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8 min-[1600px]:px-12">
                <button
                    type="button"
                    onClick={() => handleNavigate(isAdmin ? "/admin" : "/overview")}
                    aria-label="TrackMyMoney home"
                    className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35]"
                >
                   <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#9A6B0A] text-white">
    <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
</span>
                    <span className="hidden text-sm font-bold tracking-tight text-[#1C1917] sm:inline">TrackMyMoney</span>
                </button>

                <nav aria-label="Primary navigation" className="hidden min-w-0 items-center gap-1.5 lg:flex">
                    {primaryLinks.map((link) => {
                        const Icon = link.icon;
                        const active = isPathActive(link.path);
                        return (
                            <button
                                key={link.path}
                                type="button"
                                onClick={() => handleNavigate(link.path)}
                                aria-current={active ? "page" : undefined}
                                className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] ${
                                    active
                                        ? "bg-[#F5F2EB] text-[#9A6B0A]"
                                        : "text-[#78716C] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                                }`}
                            >
                                <Icon className="h-4 w-4" />
                                {link.label}
                            </button>
                        );
                    })}

                    {moreLinks.length > 0 && (
                        <div ref={moreRef} className="relative shrink-0">
                            <button
                                type="button"
                                aria-expanded={moreOpen}
                                aria-haspopup="menu"
                                onClick={() => setMoreOpen((v) => !v)}
                                className={`inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] ${
                                    isMoreActive || moreOpen
                                        ? "bg-[#F5F2EB] text-[#9A6B0A]"
                                        : "text-[#78716C] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                                }`}
                            >
                                More
                                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                            </button>

                            {moreOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-2xl border border-[#EAE5DA] bg-white p-1.5 shadow-lg"
                                >
                                    {moreLinks.map((link) => {
                                        const Icon = link.icon;
                                        const active = isPathActive(link.path);
                                        return (
                                            <button
                                                key={link.path}
                                                type="button"
                                                role="menuitem"
                                                onClick={() => handleNavigate(link.path)}
                                                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                                                    active
                                                        ? "bg-[#F5F2EB] text-[#9A6B0A]"
                                                        : "text-[#57534E] hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                                                }`}
                                            >
                                                <Icon className="h-4 w-4 shrink-0" />
                                                {link.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </nav>

                <div className="flex shrink-0 items-center gap-1.5">
                    <button
    type="button"
    aria-label="Start website tour"
    title="Take a website tour"
    onClick={onStartTour}
    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAE5DA] bg-white px-2.5 text-[11px] font-semibold text-[#57534E] shadow-2xs transition hover:border-[#D9D2C4] hover:bg-[#F5F2EB] hover:text-[#1C1917] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] sm:px-3"
>
    <Compass className="h-3.5 w-3.5" />
    <span className="hidden sm:inline">Tour</span>
</button>

{!isAdmin && (
    <button
        type="button"
        aria-label="reports PDF"
        title="reports PDF"
        onClick={() => navigate("/reports", { state: { downloadReportPdf: true } })}
        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8D5A8] bg-[#FDF7E7] px-2.5 text-[11px] font-semibold text-[#9A6B0A] shadow-2xs transition hover:border-[#D9C082] hover:bg-[#FAF0D4] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] sm:px-3"
    >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Reports</span>
    </button>
)}

                    {!isAdmin && (
                        <div className="group relative flex h-9 min-w-0 items-center">
                            <Search className="pointer-events-none absolute left-2.5 z-10 h-[17px] w-[17px] text-[#A8A29E] transition-colors group-focus-within:text-[#9A6B0A]" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(event) => onSearchChange(event.target.value)}
                                onKeyDown={handleSearchKeyDown}
                                placeholder="Search transactions"
                                aria-label="Search transactions"
                                className={`h-9 rounded-full border border-transparent bg-transparent text-xs text-[#1C1917] outline-none transition-all duration-300 ease-out placeholder:text-transparent group-hover:placeholder:text-[#A8A29E] group-focus-within:border-[#EAE5DA] group-focus-within:bg-white group-focus-within:placeholder:text-[#A8A29E] ${
                                    hasSearch
                                        ? "w-32 border-[#EAE5DA] bg-white pl-8 pr-3 sm:w-44"
                                        : "w-9 pl-8 pr-0 group-hover:w-32 group-hover:pr-3 group-focus-within:w-32 group-focus-within:pr-3 sm:group-hover:w-44 sm:group-focus-within:w-44"
                                }`}
                            />
                        </div>
                    )}

                    {!isAdmin && (
                        <button
                            type="button"
                            aria-label="Open calendar"
                            title="Calendar"
                            onClick={() => handleNavigate("/calendar")}
                            className={`${iconButtonClass} ${isPathActive("/calendar") ? "bg-[#F5F2EB] text-[#9A6B0A]" : ""}`}
                        >
                            <CalendarDays className="h-[18px] w-[18px]" />
                        </button>
                    )}

                    <button
                        type="button"
                        aria-label="Notifications"
                        title="Notifications"
                        aria-expanded={notificationsOpen}
                        onClick={() => {
                            setProfileOpen(false);
                            setMoreOpen(false);
                            setNotificationsOpen((v) => !v);
                        }}
                        className={`${iconButtonClass} relative`}
                    >
                        <Bell className="h-[18px] w-[18px]" />
                        {notificationCount > 0 && (
                            <span
                                aria-hidden="true"
                                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#C26A18] ring-2 ring-[#FCFBF7]"
                            />
                        )}
                    </button>

                    <button
                        type="button"
                        aria-label="Open profile"
                        title="Profile"
                        onClick={openProfile}
                        className="ml-0.5 grid h-9 w-9 cursor-pointer place-items-center rounded-full transition-all duration-200 hover:bg-[#F5F2EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] active:scale-95"
                    >
                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt={displayName}
                                className="h-[30px] w-[30px] shrink-0 rounded-full border-2 border-[#D6D0C4] object-cover transition-colors hover:border-[#C9C2B5]"
                            />
                        ) : (
                            <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-[#D6D0C4] bg-[#ECEAE5] text-[11px] font-semibold text-[#57534E] transition-colors hover:border-[#C9C2B5]">
                                {initials}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {notificationsOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" aria-hidden="true" onClick={() => setNotificationsOpen(false)} />
                    <aside className="slide-in-right fixed right-0 top-0 z-50 flex h-full w-[25rem] max-w-[92vw] flex-col overflow-hidden border-l border-[#E5E2D9] bg-[#F7F6F1] text-[#1C1917] shadow-[-24px_0_60px_rgba(28,25,23,0.2)]">
                        <div className="flex items-center justify-between border-b border-[#EAE5DA] bg-white px-6 py-5">
                            <h2 className="text-lg font-bold tracking-tight text-[#211F1B]">Notifications</h2>
                            <button
                                type="button"
                                aria-label="Close notifications"
                                onClick={() => setNotificationsOpen(false)}
                                className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#EAE5DA] bg-white text-[#78716C] shadow-sm transition hover:border-[#D9D2C4] hover:text-[#1C1917]"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6">
                            {isAdmin ? (
                                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                                    <div className="flex items-start gap-3">
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F0EFEB] text-[#78716C]">
                                            <Bell className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#211F1B]">No new notifications</p>
                                            <p className="mt-1 text-[11.5px] leading-relaxed text-[#78716C]">Platform alerts and system notices will appear here.</p>
                                        </div>
                                    </div>
                                </div>
                            ) : notificationCount === 0 ? (
                                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                                    <div className="flex items-start gap-3">
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F0EFEB] text-[#78716C]">
                                            <Bell className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#211F1B]">No new notifications</p>
                                            <p className="mt-1 text-[11.5px] leading-relaxed text-[#78716C]">Budget alerts and bill reminders will appear here when something needs your attention.</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {budgetAlerts.length > 0 && (
                                        <section>
                                            <div className="space-y-2">
                                                {budgetAlerts.map((alert) => (
                                                    <button
                                                        key={alert.id}
                                                        type="button"
                                                        onClick={() => handleNavigate("/budgets")}
                                                        className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[#EFECE4] bg-white p-3 text-left transition hover:border-[#E3D8BE] hover:bg-[#FFFCF5]"
                                                    >
                                                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F0EFEB] text-[#78716C]">
                                                            <Wallet className="h-4 w-4" />
                                                        </span>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <p className="truncate text-[12px] font-semibold text-[#1C1917]">{alert.category}</p>
                                                                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${alert.status === "over" ? "bg-[#FBEAE8] text-[#A3201A]" : "bg-[#FDF3D7] text-[#9A6B0A]"}`}>
                                                                    {alert.status === "over" ? "Over budget" : "Near limit"}
                                                                </span>
                                                            </div>
                                                            <p className="mt-0.5 text-[10.5px] text-[#78716C]">
                                                                {formatSpacedINR(alert.spent)} of {formatSpacedINR(alert.limit)} used ({alert.percent}%)
                                                            </p>
                                                        </div>
                                                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#C4BBAA]" />
                                                    </button>
                                                ))}
                                            </div>
                                        </section>
                                    )}
                                    {billReminders.length > 0 && (
                                        <section>
                                            <div className="space-y-2">
                                                {billReminders.map((bill) => (
                                                    <button
                                                        key={bill.id}
                                                        type="button"
                                                        onClick={() => handleNavigate("/bills")}
                                                        className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[#EFECE4] bg-white p-3 text-left transition hover:border-[#E3D8BE] hover:bg-[#FFFCF5]"
                                                    >
                                                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F0EFEB] text-[#78716C]">
                                                            <CalendarClock className="h-4 w-4" />
                                                        </span>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <p className="truncate text-[12px] font-semibold text-[#1C1917]">{bill.title}</p>
                                                                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${bill.status === "overdue" ? "bg-[#FBEAE8] text-[#A3201A]" : "bg-[#FDF3D7] text-[#9A6B0A]"}`}>
                                                                    {bill.status === "overdue" ? "Overdue" : "Due soon"}
                                                                </span>
                                                            </div>
                                                            <p className="mt-0.5 text-[10.5px] text-[#78716C]">
                                                                {formatSpacedINR(bill.amount)} · {bill.frequency} · {formatDueLabel(bill.nextDue)}
                                                            </p>
                                                        </div>
                                                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#C4BBAA]" />
                                                    </button>
                                                ))}
                                            </div>
                                        </section>
                                    )}
                                </>
                            )}
                        </div>
                    </aside>
                </>
            )}

            {profileOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" aria-hidden="true" onClick={() => setProfileOpen(false)} />
                    <ProfilePanel user={user} initials={initials} onClose={() => setProfileOpen(false)} onLogout={handleLogout} onNavigate={handleNavigate} />
                </>
            )}

            <nav
                aria-label="Mobile navigation"
                className="no-scrollbar fixed inset-x-0 bottom-0 z-[45] flex h-[68px] w-full items-center justify-between gap-1 overflow-x-auto border-t border-[#E7E2D8] bg-[#FCFBF7]/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(28,25,23,0.08)] backdrop-blur-xl lg:hidden"
            >
                {mobileLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isPathActive(link.path);
                    return (
                        <button
                            key={link.path}
                            type="button"
                            onClick={() => handleNavigate(link.path)}
                            aria-label={link.label}
                            title={link.label}
                            aria-current={active ? "page" : undefined}
                            className={`flex h-full min-w-[64px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 text-[10px] font-medium transition ${
                                active ? "text-[#9A6B0A]" : "text-[#8B867D] hover:text-[#57534E]"
                            }`}
                        >
                            <span className={`grid h-8 w-8 place-items-center rounded-xl transition ${active ? "bg-[#F5F0E4]" : ""}`}>
                                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.9} />
                            </span>
                            <span className="truncate">{link.label === "Recurring Expenses" ? "Recurring" : link.label === "Loans & EMI" ? "Loans" : link.label}</span>
                        </button>
                    );
                })}
            </nav>
        </header>
    );
};

export default TopNavbar;