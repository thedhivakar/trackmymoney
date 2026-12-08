import React, { useMemo } from "react";
import type { AuthUser, Transaction } from "../types/finance";

export interface OverviewPageProps {
    transactions?: Transaction[];
    loading?: boolean;
    error?: string | null;
    user?: AuthUser | null;
}

const MONEY_QUOTES = [
    "Do not save what is left after spending, but spend what is left after saving.",
    "Small daily habits with money compound into lasting freedom.",
    "A budget is telling your money where to go instead of wondering where it went.",
    "Beware of little expenses; a small leak will sink a great ship.",
    "Clarity on every rupee today makes tomorrow easier.",
] as const;

const getTimeGreeting = (date: Date = new Date()): string => {
    const hour = date.getHours();
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 22) return "Good evening";
    return "Good night";
};

export const OverviewPage: React.FC<OverviewPageProps> = ({ user }) => {
    const greeting = useMemo(() => getTimeGreeting(), []);
    const subtitleQuote = useMemo(() => {
        const now = new Date();
        const dayIndex =
            Math.floor(now.getTime() / (1000 * 60 * 60 * 24)) % MONEY_QUOTES.length;
        return MONEY_QUOTES[dayIndex];
    }, []);

    const cleanUsername = user?.username?.trim().replace(/^@/, "") || "";
    const loginLabel = cleanUsername
        ? `@${cleanUsername}`
        : user?.name?.trim() || "";

    return (
        <div className="font-inter p-6 text-stone-900 sm:p-8">
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    {loginLabel ? `${greeting}, ${loginLabel}` : greeting}
                </h1>
                <p className="mt-1 text-xs text-[#78716C]">{subtitleQuote}</p>
            </div>
        </div>
    );
};

export default OverviewPage;