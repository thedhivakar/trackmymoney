import React, { useState } from "react";
import { Check, ClipboardCopy, Terminal } from "lucide-react";
import { WHATSAPP_COMMANDS } from "./whatsappUtils";

export const WhatsAppCommandReference: React.FC = () => {
    const [copied, setCopied] = useState<string | null>(null);

    const copy = async (value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(value);
            window.setTimeout(() => setCopied(null), 1600);
        } catch {
            // Clipboard access can be blocked; the example stays visible.
        }
    };

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                        <Terminal className="h-4 w-4 text-[#0B4F3A]" />
                        What you can send
                    </h2>
                    <p className="mt-0.5 text-[11.5px] text-[#78716C]">
                        Short, plain-language commands. No menus to memorise.
                    </p>
                </div>
                <span className="shrink-0 rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-2.5 py-1 text-[10px] font-semibold text-[#78716C]">
                    {WHATSAPP_COMMANDS.length} commands
                </span>
            </div>

            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {WHATSAPP_COMMANDS.map((item) => {
                    const Icon = item.icon;
                    const isCopied = copied === item.example;
                    return (
                        <li
                            key={item.command}
                            className="group rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] p-3 transition hover:border-[#BFDCCB] hover:bg-[#F7FBF8]"
                        >
                            <div className="flex items-start gap-2.5">
                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#E4F1EA] text-[#0B4F3A]">
                                    <Icon className="h-3.5 w-3.5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <code className="truncate font-mono text-[11px] font-semibold text-[#1C1917]">
                                            {item.example}
                                        </code>
                                        <button
                                            type="button"
                                            onClick={() => copy(item.example)}
                                            aria-label={`Copy ${item.command} command`}
                                            className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-[#A8A29E] transition hover:bg-white hover:text-[#0B4F3A]"
                                        >
                                            {isCopied ? (
                                                <Check className="h-3 w-3 text-[#0B4F3A]" />
                                            ) : (
                                                <ClipboardCopy className="h-3 w-3" />
                                            )}
                                        </button>
                                    </div>
                                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#78716C]">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

export default WhatsAppCommandReference;
