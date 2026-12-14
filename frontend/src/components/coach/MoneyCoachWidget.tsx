import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import type { Transaction } from "../../types/finance";
import { MoneyCoachPanel } from "./MoneyCoachPanel";
import { useMoneyCoach } from "./useMoneyCoach";

export interface MoneyCoachWidgetProps {
    transactions: Transaction[];
}

export const MoneyCoachWidget: React.FC<MoneyCoachWidgetProps> = ({
    transactions,
}) => {
    const [open, setOpen] = useState(false);
    const { messages, sending, send, clear } = useMoneyCoach(transactions);

    useEffect(() => {
        if (!open) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [open]);

    return (
        <>
            <MoneyCoachPanel
                open={open}
                messages={messages}
                sending={sending}
                onClose={() => setOpen(false)}
                onSend={(message) => void send(message)}
                onClear={clear}
            />

            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-controls="money-coach-panel"
                title={open ? "Close Money Coach" : "Money Coach"}
                aria-label={open ? "Close Money Coach" : "Open Money Coach"}
                className={`coach-shine fixed right-4 bottom-4 z-40 grid h-11 w-11 cursor-pointer place-items-center overflow-hidden rounded-full border border-[#E8C66A] shadow-lg transition active:scale-[0.98] sm:right-6 sm:bottom-6 ${
                    open
                        ? "bg-[#F4D58D] text-[#7A5606] ring-2 ring-[#FDF3D7]"
                        : "bg-[#FDF3D7] text-[#9A6B0A] hover:bg-[#F4D58D]"
                }`}
            >
                <Sparkles className="relative z-10 h-[18px] w-[18px]" />
            </button>
        </>
    );
};

export default MoneyCoachWidget;
