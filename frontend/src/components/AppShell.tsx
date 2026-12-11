import React, { useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import type { AuthUser, NavSectionId } from "../types/finance";

export interface AppShellProps {
    activeNav: NavSectionId;
    user?: AuthUser | null;
    searchQuery?: string;
    onSearchChange?: (query: string) => void;
    onSelectNav: (id: NavSectionId) => void;
    onLogout: () => void | Promise<void>;
    children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
    activeNav,
    user,
    onSelectNav,
    onLogout,
    children,
}) => {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    return (
        <div className="font-inter flex min-h-screen bg-[#FAF8F3] text-[#1d1809] antialiased">
            <Sidebar
                activeNav={activeNav}
                user={user}
                onSelectNav={onSelectNav}
                mobileOpen={mobileSidebarOpen}
                onCloseMobile={() => setMobileSidebarOpen(false)}
                onLogout={onLogout}
            />

            <main className="min-w-0 flex-1">
                <div className="flex items-center px-5 pt-4 lg:hidden">
                    <button
                        type="button"
                        aria-label="Open navigation menu"
                        onClick={() => setMobileSidebarOpen(true)}
                        className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#EAE5DA] bg-white text-xs font-semibold text-[#1d1809] transition hover:bg-[#FCFBF7]"
                    >
                        <Menu className="h-4 w-4" />
                    </button>
                </div>

                {children}
            </main>
        </div>
    );
};

export default AppShell;