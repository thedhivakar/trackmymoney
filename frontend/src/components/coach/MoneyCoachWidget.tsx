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
                aria-label={
                    open ? "Close Money Coach" : "Open Money Coach"
                }
                className={`fixed right-4 bottom-4 z-40 grid h-11 w-11 cursor-pointer place-items-center rounded-full shadow-lg transition active:scale-[0.98] sm:right-6 sm:bottom-6 ${
                    open
                        ? "bg-[#9A6B0A] text-white hover:bg-[#875D08]"
                        : "bg-[#FDF3D7] text-[#9A6B0A] hover:bg-[#FCEBBE]"
                }`}
            >
                <Sparkles className="h-[18px] w-[18px]" />
                {!open && (
                    <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-[#7ED0A3] ring-2 ring-[#FAF8F3]" />
                )}
            </button>
        </>
    );
};

export default MoneyCoachWidget;
