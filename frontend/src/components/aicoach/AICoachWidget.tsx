import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Sparkles, X } from "lucide-react";
import type { Transaction } from "../../types/finance";
import {
    buildAiCoachData,
    getCoachAnswer,
    QUICK_QUESTIONS,
} from "./aiCoachUtils";

export interface AICoachWidgetProps {
    transactions?: Transaction[];
}

interface ChatMessage {
    role: "user" | "coach";
    text: string;
}

export const AICoachWidget: React.FC<AICoachWidgetProps> = ({
    transactions = [],
}) => {
    const [open, setOpen] = useState(false);
    const [question, setQuestion] = useState("");
    const data = useMemo(() => buildAiCoachData(transactions), [transactions]);
    const [messages, setMessages] = useState<ChatMessage[]>(() => [
        {
            role: "coach",
            text: `Hi! I'm your AI Coach. I found ${data.summary.insightCount} insight${data.summary.insightCount === 1 ? "" : "s"} in your money data. Ask me anything about spending, savings, budgets, or bills.`,
        },
    ]);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const node = scrollRef.current;
        if (node) node.scrollTop = node.scrollHeight;
    }, [messages, open]);

    const ask = (prompt: string) => {
        const clean = prompt.trim();
        if (!clean) return;
        const answer = getCoachAnswer(clean, data);
        setMessages((prev) => [
            ...prev,
            { role: "user", text: clean },
            { role: "coach", text: answer },
        ]);
        setQuestion("");
    };

    const hasAsked = messages.some((message) => message.role === "user");

    return (
        <>
            {open && (
                <section
                    aria-label="AI Coach chat"
                    className="fixed right-4 bottom-24 z-50 flex h-[min(30rem,calc(100dvh-8rem))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-[0_20px_50px_rgba(28,25,23,0.20)] sm:right-6 sm:bottom-26"
                >
                    <header className="flex shrink-0 items-center gap-3 border-b border-[#3A3428] bg-[#1F1B16] px-4 py-3 text-white">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#9A6B0A] shadow-[0_6px_16px_rgba(154,107,10,0.35)]">
                            <Sparkles className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold leading-tight">
                                AI Coach
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-[#A8A29E]">
                                {data.summary.insightCount} insight
                                {data.summary.insightCount === 1 ? "" : "s"} ready · ask me anything
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close AI Coach"
                            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#A8A29E] transition hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </header>

                    <div
                        ref={scrollRef}
                        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#FCFBF7] px-4 py-4"
                    >
                        {messages.map((message, index) => (
                            <div
                                key={`${message.role}-${index}`}
                                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[11.5px] leading-relaxed ${
                                        message.role === "user"
                                            ? "rounded-br-sm bg-[#9A6B0A] text-white"
                                            : "rounded-bl-sm border border-[#EFECE4] bg-white text-[#57534E] shadow-2xs"
                                    }`}
                                >
                                    {message.text}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="shrink-0 border-t border-[#EFECE4] bg-white px-3 py-3">
                        {!hasAsked && (
                            <div className="mb-2.5 flex flex-wrap gap-1.5">
                                {QUICK_QUESTIONS.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => ask(item)}
                                        className="cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-2.5 py-1 text-[10px] font-medium text-[#78716C] transition hover:border-[#F4E3B2] hover:bg-[#FDF3D7] hover:text-[#9A6B0A]"
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        )}
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                ask(question);
                            }}
                            className="flex items-center gap-2"
                        >
                            <input
                                value={question}
                                onChange={(event) => setQuestion(event.target.value)}
                                placeholder="Ask about your money..."
                                aria-label="Ask AI Coach"
                                className="h-10 min-w-0 flex-1 rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs text-[#1C1917] outline-none placeholder:text-[#A8A29E] focus:border-[#D9C89A] focus:ring-2 focus:ring-[#F4E3B2]/60"
                            />
                            <button
                                type="submit"
                                aria-label="Send message"
                                disabled={!question.trim()}
                                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-[#9A6B0A] text-white transition hover:bg-[#855C09] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </form>
                    </div>
                </section>
            )}

            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-label={open ? "Close AI Coach" : "Open AI Coach"}
                title="AI Coach"
                className="fixed right-4 bottom-4 z-50 grid h-13 w-13 cursor-pointer place-items-center rounded-full bg-[#9A6B0A] text-white shadow-[0_10px_28px_rgba(154,107,10,0.42)] transition hover:scale-105 hover:bg-[#855C09] active:scale-95 sm:right-6 sm:bottom-6 sm:h-14 sm:w-14"
            >
                {open ? (
                    <X className="h-6 w-6" />
                ) : (
                    <p className="text-lg font-bold">AI</p>
                )}
            </button>
        </>
    );
};

export default AICoachWidget;
