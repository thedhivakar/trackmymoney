import React, { useState } from "react";
import Sidebar from "./Sidebar";
import TopNavbar from "./TopNavbar";
import AICoachWidget from "./aicoach/AICoachWidget";
import type { AuthUser, NavSectionId, Transaction } from "../types/finance";

export interface AppShellProps {
    activeNav: NavSectionId;
    user?: AuthUser | null;
    searchQuery?: string;
    onSearchChange?: (query: string) => void;
    onSelectNav: (id: NavSectionId) => void;
    onLogout: () => void | Promise<void>;
    transactions?: Transaction[];
    children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
    activeNav,
    user,
    searchQuery = "",
    onSearchChange,
    onSelectNav,
    onLogout,
    transactions = [],
    children,
}) => {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    return (
        <div className="app-shell font-inter flex h-dvh w-full overflow-hidden bg-[#FAF8F3] text-[#1d1809] antialiased">
            <Sidebar
                activeNav={activeNav}
                user={user}
                onSelectNav={onSelectNav}
                mobileOpen={mobileSidebarOpen}
                onCloseMobile={() => setMobileSidebarOpen(false)}
                onLogout={onLogout}
            />

            <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <TopNavbar
                    user={user}
                    searchQuery={searchQuery}
                    onSearchChange={onSearchChange ?? (() => undefined)}
                    onLogout={onLogout}
                    onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
                    transactions={transactions}
                />

                <div className="app-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                    {children}
                </div>
            </main>

            <AICoachWidget transactions={transactions} />
        </div>
    );
};

export default AppShell;
