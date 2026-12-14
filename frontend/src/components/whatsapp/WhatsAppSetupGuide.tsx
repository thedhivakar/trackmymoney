import React, { useState } from "react";
import {
    Check,
    ClipboardCopy,
    KeyRound,
    Link2,
    ServerCog,
    Webhook,
} from "lucide-react";
import type { WhatsAppStatus } from "../../services/whatsappApi";

export interface WhatsAppSetupGuideProps {
    status: WhatsAppStatus | null;
}

const STEPS = [
    {
        title: "Create a Meta app",
        body: "In Meta for Developers, create a Business app and add the WhatsApp product. Open WhatsApp > API Setup and copy the Phone number ID and the access token. They are two different values.",
    },
    {
        title: "Set backend environment",
        body: "In backend/.env, set WHATSAPP_PHONE_NUMBER_ID to the Phone number ID and WHATSAPP_TOKEN to the access token. Add WHATSAPP_APP_SECRET from App settings > Basic so webhooks are signature-verified. Restart the backend; mock mode switches to live automatically when both token and phone number ID are present.",
    },
    {
        title: "Register the webhook",
        body: "Point the WhatsApp webhook to your public URL plus /api/whatsapp/webhook. Use the verify token below during the Meta subscription handshake.",
    },
    {
        title: "Link your number",
        body: "Generate a link code above, then send \"link <code>\" to the business number. After that every message is answered with your real data.",
    },
];

export const WhatsAppSetupGuide: React.FC<WhatsAppSetupGuideProps> = ({
    status,
}) => {
    const [copied, setCopied] = useState<string | null>(null);
    const mode = status?.provider.mode ?? "mock";
    const webhookPath = status?.webhook.path ?? "/api/whatsapp/webhook";
    const verifyToken = status?.webhook.verifyToken ?? "trackmymoney-verify";

    const copy = async (value: string, key: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(key);
            window.setTimeout(() => setCopied(null), 1600);
        } catch {
            // Clipboard access can be blocked; the value stays visible.
        }
    };

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                        <ServerCog className="h-4 w-4 text-[#9A6B0A]" />
                        Going live
                    </h2>
                    <p className="mt-0.5 text-[11.5px] text-[#78716C]">
                        The app works in mock mode today. Four steps to real
                        WhatsApp delivery.
                    </p>
                </div>
                <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                        mode === "live"
                            ? "border-[#BFDCCB] bg-[#E4F1EA] text-[#0B4F3A]"
                            : "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                    }`}
                >
                    {mode === "live" ? "Live" : "Mock mode"}
                </span>
            </div>

            <ol className="mt-4 space-y-2.5">
                {STEPS.map((step, index) => (
                    <li key={step.title} className="flex gap-2.5">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FDF3D7] text-[10.5px] font-bold text-[#9A6B0A]">
                            {index + 1}
                        </span>
                        <div className="min-w-0">
                            <p className="text-[11.5px] font-semibold text-[#1C1917]">
                                {step.title}
                            </p>
                            <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#78716C]">
                                {step.body}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>

            <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <Webhook className="h-3.5 w-3.5 shrink-0 text-[#0B4F3A]" />
                        <div className="min-w-0">
                            <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#A8A29E]">
                                Webhook path
                            </p>
                            <code className="block truncate font-mono text-[10.5px] text-[#1C1917]">
                                {webhookPath}
                            </code>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => copy(webhookPath, "webhook")}
                        aria-label="Copy webhook path"
                        className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-[#A8A29E] transition hover:bg-white hover:text-[#0B4F3A]"
                    >
                        {copied === "webhook" ? (
                            <Check className="h-3 w-3 text-[#0B4F3A]" />
                        ) : (
                            <ClipboardCopy className="h-3 w-3" />
                        )}
                    </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#9A6B0A]" />
                        <div className="min-w-0">
                            <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#A8A29E]">
                                Verify token
                            </p>
                            <code className="block truncate font-mono text-[10.5px] text-[#1C1917]">
                                {verifyToken}
                            </code>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => copy(verifyToken, "verify")}
                        aria-label="Copy verify token"
                        className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-[#A8A29E] transition hover:bg-white hover:text-[#0B4F3A]"
                    >
                        {copied === "verify" ? (
                            <Check className="h-3 w-3 text-[#0B4F3A]" />
                        ) : (
                            <ClipboardCopy className="h-3 w-3" />
                        )}
                    </button>
                </div>
            </div>

            <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-[#EAE5DA] bg-[#FAF8F3] px-3 py-2 text-[10px] leading-relaxed text-[#78716C]">
                <Link2 className="mt-0.5 h-3 w-3 shrink-0" />
                Meta needs a public HTTPS URL for the webhook. Use a tunnel such
                as ngrok or Cloudflare Tunnel while developing.
            </p>
        </section>
    );
};

export default WhatsAppSetupGuide;
