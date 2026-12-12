import React, { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
    Bot,
    Info,
    Send,
    Smartphone,
    Sparkles,
    Trash2,
} from "lucide-react";
import {
    formatChatTime,
    type WhatsAppChatMessage,
} from "./whatsappUtils";
import { WhatsAppText } from "./WhatsAppText";

const QUICK_COMMANDS = [
    "summary",
    "spend",
    "budget",
    "goals",
    "save",
    "add 250 food lunch",
];

export interface WhatsAppSimulatorProps {
    messages: WhatsAppChatMessage[];
    sending: boolean;
    connected: boolean;
    onSend: (message: string) => void;
    onClear: () => void;
}

export const WhatsAppSimulator: React.FC<WhatsAppSimulatorProps> = ({
    messages,
    sending,
    connected,
    onSend,
    onClear,
}) => {
    const [draft, setDraft] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const node = scrollRef.current;
        if (node) {
            node.scrollTop = node.scrollHeight;
        }
    }, [messages, sending]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const value = draft.trim();
        if (!value || sending) return;
        onSend(value);
        setDraft("");
    };

    return (
        <section className="flex flex-col overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
            <header className="flex items-start justify-between gap-3 border-b border-[#EAE5DA] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E4F1EA] text-[#0B4F3A]">
                        <Bot className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                            Bot simulator
                            <span className="rounded-full bg-[#FDF3D7] px-1.5 py-0.5 text-[9px] font-semibold text-[#9A6B0A]">
                                Uses your data
                            </span>
                        </h2>
                        <p className="mt-0.5 truncate text-[10.5px] text-[#78716C]">
                            Send a message and see exactly how the bot replies.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClear}
                    aria-label="Clear simulator chat"
                    title="Clear simulator chat"
                    className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg text-[#A8A29E] transition hover:bg-[#F5F2EB] hover:text-[#57534E]"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                </button>
            </header>

            <div
                ref={scrollRef}
                className="h-[340px] space-y-3 overflow-y-auto bg-[#F7F4EE] px-3 py-3"
            >
                {messages.map((message) => {
                    const isUser = message.from === "user";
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
                                        ? "max-w-[86%] rounded-2xl rounded-br-md bg-[#DDF0E5] px-3 py-2 text-[11.5px] leading-relaxed text-[#1C1917] shadow-2xs"
                                        : "max-w-[88%] rounded-2xl rounded-bl-md border border-[#EAE5DA] bg-white px-3 py-2 text-[11.5px] leading-relaxed text-[#1C1917] shadow-2xs"
                                }
                            >
                                <WhatsAppText content={message.content} />
                            </div>
                            <span className="mt-0.5 flex items-center gap-1 px-1 text-[9px] tabular-nums text-[#A8A29E]">
                                {isUser ? (
                                    <>
                                        <Smartphone className="h-2.5 w-2.5" />
                                        You
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="h-2.5 w-2.5" />
                                        Track My Money
                                    </>
                                )}{" "}
                                · {formatChatTime(message.createdAt)}
                            </span>
                        </div>
                    );
                })}

                {sending && (
                    <div className="mr-auto flex w-fit items-center gap-2 rounded-2xl rounded-bl-md border border-[#EAE5DA] bg-white px-3 py-2.5 shadow-2xs">
                        <span className="flex items-center gap-1">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0B4F3A] [animation-delay:-0.3s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0B4F3A] [animation-delay:-0.15s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0B4F3A]" />
                        </span>
                        <span className="text-[10.5px] text-[#78716C]">
                            Typing…
                        </span>
                    </div>
                )}
            </div>

            <div className="space-y-2 border-t border-[#EAE5DA] bg-white p-3">
                <div className="flex flex-wrap gap-1.5">
                    {QUICK_COMMANDS.map((command) => (
                        <button
                            key={command}
                            type="button"
                            onClick={() => onSend(command)}
                            disabled={sending}
                            className="cursor-pointer rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-1 font-mono text-[10px] font-medium text-[#57534E] transition hover:border-[#BFDCCB] hover:bg-[#E4F1EA] hover:text-[#0B4F3A] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {command}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Type a WhatsApp message…"
                        aria-label="Simulated WhatsApp message"
                        className="h-9 min-w-0 flex-1 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-[11.5px] text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#0B4F3A] focus:outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!draft.trim() || sending}
                        aria-label="Send simulated message"
                        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-[#0B4F3A] text-white transition hover:bg-[#083D2D] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Send className="h-3.5 w-3.5" />
                    </button>
                </form>

                {!connected && (
                    <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-[#9A6B0A]">
                        <Info className="mt-0.5 h-3 w-3 shrink-0" />
                        The simulator works before linking. Link a number above
                        to use real WhatsApp.
                    </p>
                )}
            </div>
        </section>
    );
};

export default WhatsAppSimulator;
