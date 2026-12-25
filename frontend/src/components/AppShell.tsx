import React, { useState } from "react";
import TopNavbar from "./TopNavbar";
import AICoachWidget from "./aicoach/AICoachWidget";
import WebsiteTour from "./WebsiteTour";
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
    user,
    searchQuery = "",
    onSearchChange,
    onLogout,
    transactions = [],
    children,
}) => {
    const [tourOpen, setTourOpen] = useState(false);

    return (
        <div className="app-shell font-inter flex h-dvh w-full overflow-hidden bg-[#FAF8F3] text-[#1d1809] antialiased">
            <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <TopNavbar
                    user={user}
                    searchQuery={searchQuery}
                    onSearchChange={onSearchChange ?? (() => undefined)}
                    onLogout={onLogout}
                    onStartTour={() => setTourOpen(true)}
                    transactions={transactions}
                />

                <div className="app-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-[calc(68px+env(safe-area-inset-bottom))] lg:pb-0">
                    {children}
                </div>
            </main>

            <AICoachWidget transactions={transactions} />
            {tourOpen && <WebsiteTour isAdmin={user?.role === "admin"} onClose={() => setTourOpen(false)} />}
        </div>
    );
};

export default AppShell;
