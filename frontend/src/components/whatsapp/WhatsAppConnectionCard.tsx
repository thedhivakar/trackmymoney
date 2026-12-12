import React, { useState } from "react";
import {
    Check,
    CheckCircle2,
    ClipboardCopy,
    Info,
    KeyRound,
    Link2,
    Loader2,
    Unplug,
} from "lucide-react";
import type {
    WhatsAppLinkCode,
    WhatsAppStatus,
} from "../../services/whatsappApi";
import { formatLinkedAt } from "./whatsappUtils";

export interface WhatsAppConnectionCardProps {
    status: WhatsAppStatus | null;
    linkCode: WhatsAppLinkCode | null;
    loading: boolean;
    generating: boolean;
    unlinking: boolean;
    onGenerate: () => void;
    onUnlink: () => void;
}

export const WhatsAppConnectionCard: React.FC<
    WhatsAppConnectionCardProps
> = ({
    status,
    linkCode,
    loading,
    generating,
    unlinking,
    onGenerate,
    onUnlink,
}) => {
    const [copied, setCopied] = useState<string | null>(null);
    const connected = Boolean(status?.connected);
    const mode = status?.provider.mode ?? "mock";

    const copy = async (value: string, key: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(key);
            window.setTimeout(() => setCopied(null), 1600);
        } catch {
            // Clipboard access can be blocked; the code stays visible.
        }
    };

    const expiryLabel = linkCode
        ? new Intl.DateTimeFormat("en-US", {
              hour: "2-digit",
              minute: "2-digit",
          }).format(new Date(linkCode.expiresAt))
        : "";

    return (
        <section className="space-y-4 rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                        <Link2 className="h-4 w-4 text-[#9A6B0A]" />
                        Connection
                    </h2>
                    <p className="mt-0.5 text-[11.5px] text-[#78716C]">
                        Link your WhatsApp number to this account.
                    </p>
                </div>
                <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                        connected
                            ? "border-[#CBE6D6] bg-[#E6F4EC] text-[#1B5E3A]"
                            : "border-[#EAE5DA] bg-[#FCFBF7] text-[#78716C]"
                    }`}
                >
                    {connected ? "Linked" : "Not linked"}
                </span>
            </div>

            {connected ? (
                <div className="space-y-3">
                    <div className="rounded-xl border border-[#CBE6D6] bg-[#E6F4EC] px-4 py-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1B5E3A]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            WhatsApp is connected
                        </p>
                        <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-[#1B5E3A]">
                            {status?.number || "\u2022\u2022\u2022\u2022"}
                        </p>
                        {status?.linkedAt && (
                            <p className="mt-0.5 text-[10.5px] text-[#3F7A58]">
                                Linked on {formatLinkedAt(status.linkedAt)}
                            </p>
                        )}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#78716C]">
                        Messages from this number are treated as yours. Unlink
                        it if you change phones or want to stop using WhatsApp.
                    </p>
                    <button
                        type="button"
                        onClick={onUnlink}
                        disabled={unlinking}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F3C7C3] bg-[#FCEAEA] px-4 text-xs font-semibold text-[#C8372D] transition hover:bg-[#F9DCDC] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {unlinking ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Unplug className="h-3.5 w-3.5" />
                        )}
                        <span>
                            {unlinking ? "Unlinking…" : "Unlink number"}
                        </span>
                    </button>
                </div>
            ) : (
                <div className="space-y-3">
                    <p className="text-[11.5px] leading-relaxed text-[#57534E]">
                        Generate a one-time code, then send it from WhatsApp to
                        prove the number belongs to you. The code expires in 15
                        minutes.
                    </p>

                    <button
                        type="button"
                        onClick={onGenerate}
                        disabled={generating || loading}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {generating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <KeyRound className="h-3.5 w-3.5" />
                        )}
                        <span>
                            {generating ? "Generating…" : "Generate link code"}
                        </span>
                    </button>

                    {linkCode && (
                        <div className="space-y-2.5 rounded-xl border border-[#F4E3B2] bg-[#FDF9ED] px-4 py-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#9A6B0A]">
                                        Your link code
                                    </p>
                                    <p className="mt-0.5 font-mono text-xl font-bold tracking-[0.2em] text-[#1C1917]">
                                        {linkCode.code}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        copy(linkCode.code, "code")
                                    }
                                    aria-label="Copy link code"
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#EAE5DA] bg-white px-2.5 text-[10.5px] font-medium text-[#57534E] transition hover:bg-[#FCFBF7]"
                                >
                                    {copied === "code" ? (
                                        <Check className="h-3 w-3 text-[#1B5E3A]" />
                                    ) : (
                                        <ClipboardCopy className="h-3 w-3" />
                                    )}
                                    {copied === "code" ? "Copied" : "Copy"}
                                </button>
                            </div>

                            <div className="rounded-lg border border-[#EAE5DA] bg-white px-2.5 py-2">
                                <p className="text-[10px] text-[#78716C]">
                                    Send this message from WhatsApp:
                                </p>
                                <div className="mt-0.5 flex items-center justify-between gap-2">
                                    <code className="font-mono text-[11.5px] font-semibold text-[#1C1917]">
                                        link {linkCode.code}
                                    </code>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copy(
                                                `link ${linkCode.code}`,
                                                "link"
                                            )
                                        }
                                        aria-label="Copy link command"
                                        className="text-[10px] font-semibold text-[#9A6B0A] hover:underline"
                                    >
                                        {copied === "link" ? "Copied" : "Copy"}
                                    </button>
                                </div>
                            </div>

                            <p className="text-[10px] text-[#9A6B0A]">
                                Expires at {expiryLabel}. Generate a new code if
                                it expires.
                            </p>
                            {mode === "mock" && (
                                <p className="text-[10px] font-medium text-[#9A6B0A]">
                                    Mock mode: add WhatsApp credentials on the
                                    server to complete linking with a real
                                    number. The simulator below works now.
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}

            <div
                className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[10.5px] leading-relaxed ${
                    mode === "live"
                        ? "border-[#CBE6D6] bg-[#F2FAF5] text-[#1B5E3A]"
                        : "border-[#F4E3B2] bg-[#FDF9ED] text-[#9A6B0A]"
                }`}
            >
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                    {mode === "live"
                        ? "Live channel: replies are sent through the WhatsApp Cloud API."
                        : "Mock mode: outgoing messages are logged instead of sent. The simulator below works fully. Add WhatsApp credentials on the server to go live."}
                </span>
            </div>
        </section>
    );
};

export default WhatsAppConnectionCard;
