import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Compass, X } from "lucide-react";

interface TourStep {
    path: string;
    title: string;
    description: string;
    tip: string;
}

const TOUR_STEPS: TourStep[] = [
    {
        path: "/overview",
        title: "Overview",
        description: "See your income, expenses, savings, recent transactions, and goals together.",
        tip: "Add transactions first to make your summaries and charts useful.",
    },
    {
        path: "/transactions",
        title: "Transactions",
        description: "Record income, expenses, and transfers. Search, filter, edit, or export your activity here.",
        tip: "Use Add Transaction and enter the date, category, account, and amount.",
    },
    {
        path: "/budgets",
        title: "Budgets",
        description: "Set a monthly spending limit for a category and follow how much you have used.",
        tip: "Choose categories that match the expenses you record in Transactions.",
    },
    {
        path: "/goals",
        title: "Goals",
        description: "Create a savings target, track how much you have saved, and add contributions over time.",
        tip: "Set a target amount and update saved progress as you contribute.",
    },
    {
        path: "/accounts",
        title: "Accounts",
        description: "Add the bank, cash, wallet, or card accounts you use to track balances and activity.",
        tip: "Only accounts you add are shown here.",
    },
    {
        path: "/bills",
        title: "Recurring Expenses",
        description: "Keep recurring bills and subscriptions in one place and review their next due dates.",
        tip: "Add the payment amount, frequency, and next due date to get reminders.",
    },
    {
        path: "/loans",
        title: "Loans & EMI",
        description: "Track loan principal, monthly EMI, repayment term, and related transaction activity.",
        tip: "Add each loan to see its monthly commitment in the borrowing overview.",
    },
    {
        path: "/reports",
        title: "Reports",
        description: "Review cash flow, spending categories, and monthly summaries for the period you choose.",
        tip: "Use Save PDF to print or save a report, or Export CSV for spreadsheet data.",
    },
    {
        path: "/calendar",
        title: "Calendar",
        description: "Browse your transactions by date and move between months to understand daily activity.",
        tip: "Select a date to see the transactions recorded for that day.",
    },
    {
        path: "/settings",
        title: "Profile & Settings",
        description: "Update your profile details and manage connected account preferences.",
        tip: "Open your profile menu any time to return to settings or sign out.",
    },
];

const ADMIN_TOUR_STEPS: TourStep[] = [
    {
        path: "/admin/users",
        title: "User directory",
        description: "Review member accounts, search the directory, and inspect account roles and activity totals.",
        tip: "Use the table search and filters to find a specific account.",
    },
    {
        path: "/admin/users",
        title: "Activity overview",
        description: "Review recent platform activity and account changes from the admin workspace.",
        tip: "Use Refresh to load the latest available platform data.",
    },
];

export interface WebsiteTourProps {
    onClose: () => void;
    isAdmin?: boolean;
}

export const WebsiteTour: React.FC<WebsiteTourProps> = ({ onClose, isAdmin = false }) => {
    const navigate = useNavigate();
    const [stepIndex, setStepIndex] = useState(0);
    const steps = isAdmin ? ADMIN_TOUR_STEPS : TOUR_STEPS;
    const step = steps[stepIndex];

    useEffect(() => {
        navigate(step.path);
    }, [navigate, step.path]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    const goToStep = (nextIndex: number) => {
        setStepIndex(nextIndex);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1C1917]/45 p-4 backdrop-blur-[3px]" onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="website-tour-title"
                className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#EAE5DA] bg-[#FCFBF7] text-[#1C1917] shadow-[0_28px_90px_rgba(28,25,23,0.28)]"
            >
                <div className="flex items-center justify-between border-b border-[#EAE5DA] bg-gradient-to-br from-white to-[#F2F5EB] px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-2xl border border-[#DDE8D5] bg-[#E8F0E3] text-[#315B40]"><Compass className="h-5 w-5" /></span>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#63815C]">Website tour</p>
                            <p className="mt-0.5 text-xs font-medium text-[#78716C]">Explore TrackMyMoney</p>
                        </div>
                    </div>
                    <button type="button" aria-label="Close tour" onClick={onClose} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#EAE5DA] bg-white text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"><X className="h-4 w-4" /></button>
                </div>

                <div className="px-5 py-6 sm:px-7 sm:py-7">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <p className="text-[11px] font-semibold text-[#78716C]">Step {stepIndex + 1} of {steps.length}</p>
                        <div className="flex flex-1 justify-end gap-1" aria-hidden="true">
                            {steps.map((item, index) => <span key={item.path} className={`h-1.5 w-5 rounded-full sm:w-7 ${index <= stepIndex ? "bg-[#9A6B0A]" : "bg-[#E7E2D8]"}`} />)}
                        </div>
                    </div>
                    <h2 id="website-tour-title" className="text-2xl font-bold tracking-tight">{step.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-[#57534E]">{step.description}</p>
                    <div className="mt-5 rounded-2xl border border-[#E5E8DC] bg-[#F1F4ED] px-4 py-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#52745A]">How to use it</p>
                        <p className="mt-1 text-xs leading-5 text-[#465347]">{step.tip}</p>
                    </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#EAE5DA] bg-white px-5 py-4 sm:px-6">
                    <button type="button" onClick={onClose} className="cursor-pointer rounded-lg px-2 py-2 text-xs font-semibold text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]">Skip tour</button>
                    <div className="flex items-center gap-2">
                        {stepIndex > 0 && <button type="button" onClick={() => goToStep(stepIndex - 1)} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"><ArrowLeft className="h-3.5 w-3.5" />Back</button>}
                        <button type="button" onClick={() => stepIndex === steps.length - 1 ? onClose() : goToStep(stepIndex + 1)} className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-4 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(154,107,10,0.2)] transition hover:bg-[#855C09]">
                            {stepIndex === steps.length - 1 ? <><Check className="h-3.5 w-3.5" />Finish</> : <>Next<ArrowRight className="h-3.5 w-3.5" /></>}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default WebsiteTour;
