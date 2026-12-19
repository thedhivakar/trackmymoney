import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Activity,
    AlertTriangle,
    Bell,
    CalendarClock,
    CalendarDays,
    ChevronDown,
    ChevronRight,
    Fuel,
    HandCoins,
    Menu,
    PanelsTopLeft,
    Search,
    ShieldCheck,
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

const SPACE_LINKS = [
    { path: "/personal", label: "Personal Tracker", hint: "Petrol, cab, haircut & more", icon: Fuel },
    { path: "/calendar", label: "Personal Calendar", hint: "Petrol, cab, food and daily spends", icon: CalendarDays },
    { path: "/loans", label: "Loans & EMI", hint: "Track loans and repayments", icon: HandCoins },
] as const;

const ADMIN_SPACE_LINKS = [
    { path: "/admin", label: "Admin console", hint: "Platform overview and health", icon: ShieldCheck },
    { path: "/admin/users", label: "Users", hint: "Accounts, roles and activity", icon: Users },
    { path: "/admin/activity", label: "Activity", hint: "Signups and transaction trends", icon: Activity },
] as const;

export interface TopNavbarProps {
    user?: AuthUser | null;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onLogout: () => void | Promise<void>;
    onOpenMobileSidebar: () => void;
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

export const TopNavbar: React.FC<TopNavbarProps> = ({ user, searchQuery, onSearchChange, onLogout, onOpenMobileSidebar, transactions = [] }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [spaceOpen, setSpaceOpen] = useState(false);
    const [notifTick, setNotifTick] = useState(0);

    const displayName = user?.name?.trim() || user?.username?.trim() || "Account";
    const initials = getInitials(user);
    const isAdmin = user?.role === "admin";
    const spaceLinks = isAdmin ? ADMIN_SPACE_LINKS : SPACE_LINKS;
    const hasSearch = searchQuery.length > 0;

    useEffect(() => {
        if (!profileOpen && !spaceOpen && !notificationsOpen) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") { setProfileOpen(false); setSpaceOpen(false); setNotificationsOpen(false); }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [profileOpen, spaceOpen, notificationsOpen]);

    useEffect(() => { if (notificationsOpen) setNotifTick((t) => t + 1); }, [notificationsOpen]);
    useEffect(() => {
        const onStorage = (e: StorageEvent) => { if (!e.key || e.key.includes("budget") || e.key.includes("bill")) setNotifTick((t) => t + 1); };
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
            .sort((a, b) => { if (a.status !== b.status) return a.status === "overdue" ? -1 : 1; return (a.nextDue || "").localeCompare(b.nextDue || ""); });
        return { budgetAlerts, billReminders };
    }, [transactions, isAdmin, notifTick]);

    const notificationCount = budgetAlerts.length + billReminders.length;
    const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") { event.currentTarget.blur(); navigate("/transactions"); }
        if (event.key === "Escape") { onSearchChange(""); event.currentTarget.blur(); }
    };
    const handleLogout = async () => { setProfileOpen(false); await onLogout(); };
    const handleNavigate = (path: string) => { setProfileOpen(false); setSpaceOpen(false); setNotificationsOpen(false); navigate(path); };
    const openProfile = () => { setNotificationsOpen(false); setSpaceOpen(false); setProfileOpen(true); };
    const toggleSpace = () => { setNotificationsOpen(false); setProfileOpen(false); setSpaceOpen((v) => !v); };
    const iconButtonClass = "grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl text-[#B5ADA0] transition-all duration-200 hover:bg-[#393229] hover:text-[#F2D49A] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35]";

    return (
        <header className="app-topbar relative z-[45] flex h-12 shrink-0 items-center gap-3 border-b border-[#393229] bg-[#201C17] px-3 text-[#E7E1D4] shadow-[0_2px_8px_rgba(0,0,0,0.08)] sm:px-4">
            <button type="button" aria-label="Open navigation menu" onClick={onOpenMobileSidebar} className={`${iconButtonClass} lg:hidden`}>
                <Menu className="h-[18px] w-[18px]" />
            </button>

            {!isAdmin && (
                <div className="relative">
                    <button type="button" aria-haspopup="menu" aria-expanded={spaceOpen} title="My Space" onClick={toggleSpace} className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] ${spaceOpen ? "border-[#A87508]/50 bg-[#393229] text-white shadow-inner" : "border-[#453D31] bg-[#2B261F] text-[#E7E1D4] hover:border-[#6A5430] hover:bg-[#393229] hover:text-white"}`}>
                        <PanelsTopLeft className="h-[17px] w-[17px] text-[#E5BC68]" />
                        <span className="hidden sm:inline">My Space</span>
                        <ChevronDown className={`h-3.5 w-3.5 text-[#A8A29E] transition-transform duration-200 ${spaceOpen ? "rotate-180 text-[#E5BC68]" : ""}`} />
                    </button>
                    {spaceOpen && (
                        <div role="menu" aria-label="My Space" className="absolute left-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-[#453D31] bg-[#262019] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)] animate-in fade-in slide-in-from-top-1 duration-200">
                            <p className="px-2.5 pb-2 pt-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A58C5B]">{isAdmin ? "Administration" : "My Space"}</p>
                            {spaceLinks.map((link) => {
                                const Icon = link.icon;
                                const active = location.pathname.startsWith(link.path);
                                return (
                                    <button key={link.path} type="button" role="menuitem" onClick={() => { setSpaceOpen(false); navigate(link.path); }} className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-all duration-200 ${active ? "bg-[#393229] ring-1 ring-[#51432F]" : "hover:bg-[#342D24]"}`}>
                                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors duration-200 ${active ? "bg-[#956A18] text-white shadow-sm" : "bg-[#393229] text-[#C4BBAA] group-hover:bg-[#4A3B25] group-hover:text-[#E5BC68]"}`}><Icon className="h-[17px] w-[17px]" /></span>
                                        <span className="min-w-0 flex-1">
                                            <span className={`block text-xs font-semibold ${active ? "text-white" : "text-[#E7E1D4]"}`}>{link.label}</span>
                                            <span className="mt-0.5 block truncate text-[10px] text-[#A8A29E]">{link.hint}</span>
                                        </span>
                                        {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5BC68] shadow-[0_0_6px_rgba(229,188,104,0.4)]" />}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            <div className="ml-auto flex min-w-0 items-center gap-1">
                {!isAdmin && (
                    <div className="group relative flex h-9 min-w-0 items-center">
                        <Search className="pointer-events-none absolute left-2.5 z-10 h-[17px] w-[17px] text-[#A8A29E] transition-colors group-focus-within:text-[#E5BC68]" />
                        <input type="text" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} onKeyDown={handleSearchKeyDown} placeholder="Search transactions" aria-label="Search transactions" className={`h-9 rounded-full border border-transparent bg-transparent text-xs text-[#F5F1E8] outline-none transition-all duration-300 ease-out placeholder:text-transparent group-hover:placeholder:text-[#A8A29E] group-focus-within:border-[#51432F] group-focus-within:bg-[#2B261F] group-focus-within:placeholder:text-[#A8A29E] ${hasSearch ? "w-36 border-[#51432F] bg-[#2B261F] pl-8 pr-3 sm:w-56" : "w-9 pl-8 pr-0 group-hover:w-36 group-hover:pr-3 group-focus-within:w-36 group-focus-within:pr-3 sm:group-hover:w-56 sm:group-focus-within:w-56"}`} />
                    </div>
                )}
                <button type="button" aria-label={notificationCount > 0 ? `Notifications (${notificationCount})` : "Notifications"} title="Notifications" aria-expanded={notificationsOpen} onClick={() => { setProfileOpen(false); setSpaceOpen(false); setNotificationsOpen((v) => !v); }} className={`${iconButtonClass} relative`}>
                    <Bell className="h-[18px] w-[18px]" />
                    {!isAdmin && notificationCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-[#D45A4A] px-1 text-[9px] font-bold leading-none text-white ring-2 ring-[#201C17]">{notificationCount > 9 ? "9+" : notificationCount}</span>}
                </button>
                <button type="button" aria-label="Open profile" title="Profile" onClick={openProfile} className="ml-0.5 grid h-9 w-9 cursor-pointer place-items-center rounded-full transition-all duration-200 hover:bg-[#393229] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A35] active:scale-95">
                    {user?.avatarUrl ? <img src={user.avatarUrl} alt={displayName} className="h-[30px] w-[30px] shrink-0 rounded-full border-2 border-[#6A5430] object-cover transition-colors hover:border-[#C99A35]" /> : <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-[#D6D0C4] bg-[#ECEAE5] text-[11px] font-semibold text-[#57534E] transition-colors hover:border-[#C9C2B5]">{initials}</span>}
                </button>
            </div>

            {spaceOpen && <div className="fixed inset-0 z-20" aria-hidden="true" onClick={() => setSpaceOpen(false)} />}
            {notificationsOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" aria-hidden="true" onClick={() => setNotificationsOpen(false)} />
                    <aside className="slide-in-right fixed right-0 top-0 z-50 flex h-full w-[24rem] max-w-[90vw] flex-col overflow-hidden border-l border-[#EAE5DA] bg-[#FCFBF7] text-[#1C1917] shadow-[-24px_0_60px_rgba(28,25,23,0.22)]">
                        <div className="flex items-center justify-between border-b border-[#EAE5DA] bg-white px-5 py-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A6B0A]">Notifications</p>
                                <h2 className="mt-1 text-base font-bold tracking-tight text-[#211F1B]">{isAdmin ? "System updates" : notificationCount > 0 ? `${notificationCount} thing${notificationCount === 1 ? "" : "s"} need attention` : "All caught up"}</h2>
                            </div>
                            <button type="button" aria-label="Close notifications" onClick={() => setNotificationsOpen(false)} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"><X className="h-4 w-4" /></button>
                        </div>
                        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                            {isAdmin ? (
                                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]"><Bell className="h-4 w-4" /></span><div><p className="text-sm font-semibold text-[#211F1B]">No new notifications</p><p className="mt-1 text-[11.5px] leading-relaxed text-[#78716C]">Platform alerts and system notices will appear here.</p></div></div></div>
                            ) : notificationCount === 0 ? (
                                <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E4F1EA] text-[#0B4F3A]"><Bell className="h-4 w-4" /></span><div><p className="text-sm font-semibold text-[#211F1B]">No new notifications</p><p className="mt-1 text-[11.5px] leading-relaxed text-[#78716C]">Budget alerts and bill reminders will appear here when something needs your attention.</p></div></div></div>
                            ) : (
                                <>
                                    {budgetAlerts.length > 0 && (
                                        <section>
                                            <div className="mb-2 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FBEAE8] text-[#A3201A]"><AlertTriangle className="h-3.5 w-3.5" /></span><h3 className="text-xs font-semibold text-[#1C1917]">Budget alerts</h3></div><span className="rounded-full bg-[#FBEAE8] px-2 py-0.5 text-[10px] font-semibold text-[#A3201A]">{budgetAlerts.length}</span></div>
                                            <div className="space-y-2">{budgetAlerts.map((alert) => (
                                                <button key={alert.id} type="button" onClick={() => handleNavigate("/budgets")} className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[#EFECE4] bg-white p-3 text-left transition hover:border-[#E3D8BE] hover:bg-[#FFFCF5]">
                                                    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${alert.status === "over" ? "bg-[#FBEAE8] text-[#A3201A]" : "bg-[#FDF3D7] text-[#9A6B0A]"}`}><Wallet className="h-4 w-4" /></span>
                                                    <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><p className="truncate text-[12px] font-semibold text-[#1C1917]">{alert.category}</p><span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${alert.status === "over" ? "bg-[#FBEAE8] text-[#A3201A]" : "bg-[#FDF3D7] text-[#9A6B0A]"}`}>{alert.status === "over" ? "Over budget" : "Near limit"}</span></div><p className="mt-0.5 text-[10.5px] text-[#78716C]">{formatSpacedINR(alert.spent)} of {formatSpacedINR(alert.limit)} used ({alert.percent}%)</p></div>
                                                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#C4BBAA]" />
                                                </button>
                                            ))}</div>
                                        </section>
                                    )}
                                    {billReminders.length > 0 && (
                                        <section>
                                            <div className="mb-2 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]"><CalendarClock className="h-3.5 w-3.5" /></span><h3 className="text-xs font-semibold text-[#1C1917]">Bill reminders</h3></div><span className="rounded-full bg-[#FDF3D7] px-2 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">{billReminders.length}</span></div>
                                            <div className="space-y-2">{billReminders.map((bill) => (
                                                <button key={bill.id} type="button" onClick={() => handleNavigate("/bills")} className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[#EFECE4] bg-white p-3 text-left transition hover:border-[#E3D8BE] hover:bg-[#FFFCF5]">
                                                    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${bill.status === "overdue" ? "bg-[#FBEAE8] text-[#A3201A]" : "bg-[#FDF3D7] text-[#9A6B0A]"}`}><CalendarClock className="h-4 w-4" /></span>
                                                    <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><p className="truncate text-[12px] font-semibold text-[#1C1917]">{bill.title}</p><span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${bill.status === "overdue" ? "bg-[#FBEAE8] text-[#A3201A]" : "bg-[#FDF3D7] text-[#9A6B0A]"}`}>{bill.status === "overdue" ? "Overdue" : "Due soon"}</span></div><p className="mt-0.5 text-[10.5px] text-[#78716C]">{formatSpacedINR(bill.amount)} · {bill.frequency} · {formatDueLabel(bill.nextDue)}</p></div>
                                                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#C4BBAA]" />
                                                </button>
                                            ))}</div>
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
        </header>
    );
};

export default TopNavbar;
