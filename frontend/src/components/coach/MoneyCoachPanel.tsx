import React, { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
    Bot,
    Send,
    Sparkles,
    Trash2,
    X,
} from "lucide-react";
import { CoachMessageText } from "./CoachMessageText";
import {
    COACH_SUGGESTIONS,
    formatCoachTime,
    type CoachChatMessage,
} from "./coachUtils";

export interface MoneyCoachPanelProps {
    open: boolean;
    messages: CoachChatMessage[];
    sending: boolean;
    onClose: () => void;
    onSend: (message: string) => void;
    onClear: () => void;
}

export const MoneyCoachPanel: React.FC<MoneyCoachPanelProps> = ({
    open,
    messages,
    sending,
    onClose,
    onSend,
    onClear,
}) => {
    const [draft, setDraft] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const node = scrollRef.current;
        if (node) {
            node.scrollTop = node.scrollHeight;
        }
    }, [messages, sending, open]);

    if (!open) return null;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const value = draft.trim();
        if (!value || sending) return;
        onSend(value);
        setDraft("");
    };

    return (
        <section
            id="money-coach-panel"
            aria-label="Money Coach chat"
            className="fixed right-4 bottom-24 z-40 flex h-[560px] max-h-[calc(100vh-7rem)] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-[#EAE5DA] bg-[#FAF8F3] shadow-2xl sm:right-6 sm:bottom-28"
        >
            <header className="flex items-start justify-between gap-3 bg-[#FDF3D7] px-4 py-3 text-[#9A6B0A]">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FCEBBE] text-[#9A6B0A]">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-sm font-semibold">
                            Money Coach
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCEBBE] px-1.5 py-0.5 text-[9px] font-medium text-[#9A6B0A]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#7FCFAE]" />
                                Live
                            </span>
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] text-[#9A6B0A]/70">
                            Understand spending, save more, decide better
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    {messages.length > 0 && (
                        <button
                            type="button"
                            onClick={onClear}
                            aria-label="Clear conversation"
                            title="Clear conversation"
                            className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-[#9A6B0A]/70 transition hover:bg-[#FCEBBE] hover:text-[#9A6B0A]"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close Money Coach"
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-[#9A6B0A]/70 transition hover:bg-[#FCEBBE] hover:text-[#9A6B0A]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </header>

            <div
                ref={scrollRef}
                className="flex-1 space-y-3 overflow-y-auto px-3 py-3"
            >
                {messages.length === 0 && (
                    <div className="space-y-3">
                        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-4 shadow-2xs">
                            <div className="flex items-center gap-2">
                                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                    <Bot className="h-4 w-4" />
                                </span>
                                <div>
                                    <p className="text-xs font-semibold text-[#1C1917]">
                                        Hello! I am your Money Coach.
                                    </p>
                                    <p className="text-[10.5px] text-[#78716C]">
                                        I use your real transactions and budgets.
                                    </p>
                                </div>
                            </div>
                            <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#57534E]">
                                Ask me where your money is going, whether you
                                are on budget, or how to save more. I will keep
                                it specific to your numbers.
                            </p>
                        </div>

                        <div>
                            <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#A8A29E]">
                                Try asking
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {COACH_SUGGESTIONS.map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        type="button"
                                        onClick={() => onSend(suggestion)}
                                        className="cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-2.5 py-1 text-left text-[10.5px] font-medium text-[#57534E] transition hover:border-[#F4E3B2] hover:bg-[#FDF3D7] hover:text-[#9A6B0A]"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {messages.map((message) => {
                    const isUser = message.role === "user";
                    return (
                        <div
                            key={message.id}
                            className={`flex flex-col ${
                                isUser ? "items-end" : "items-start"
                            }`}
                        >
                            <div
                                className={
                                    isUser
                                        ? "max-w-[86%] rounded-2xl rounded-br-md bg-[#9A6B0A] px-3 py-2 text-[11.5px] leading-relaxed text-white shadow-2xs"
                                        : "max-w-[92%] rounded-2xl rounded-bl-md border border-[#EAE5DA] bg-white px-3 py-2 text-[11.5px] leading-relaxed text-[#1C1917] shadow-2xs"
                                }
                            >
                                <CoachMessageText content={message.content} />
                            </div>
                            <span className="mt-0.5 px-1 text-[9px] tabular-nums text-[#A8A29E]">
                                {isUser ? "You" : "Money Coach"} ·{" "}
                                {formatCoachTime(message.createdAt)}
                            </span>
                        </div>
                    );
                })}

                {sending && (
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#EAE5DA] bg-white px-3 py-2.5 shadow-2xs mr-auto w-fit">
                        <span className="flex items-center gap-1">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9A6B0A] [animation-delay:-0.3s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9A6B0A] [animation-delay:-0.15s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9A6B0A]" />
                        </span>
                        <span className="text-[10.5px] text-[#78716C]">
                            Looking at your numbers…
                        </span>
                    </div>
                )}
            </div>

            <footer className="border-t border-[#EAE5DA] bg-white p-2.5">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Ask about your spending…"
                        aria-label="Message the Money Coach"
                        className="h-9 min-w-0 flex-1 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-[11.5px] text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!draft.trim() || sending}
                        aria-label="Send message"
                        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-[#9A6B0A] text-white transition hover:bg-[#B07D12] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Send className="h-3.5 w-3.5" />
                    </button>
                </form>
                <p className="mt-1.5 px-1 text-center text-[9px] text-[#A8A29E]">
                    Uses your transaction data. Not financial advice.
                </p>
            </footer>
        </section>
    );
};

export default MoneyCoachPanel;
