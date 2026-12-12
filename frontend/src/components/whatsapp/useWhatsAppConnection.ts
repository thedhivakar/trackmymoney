import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
    whatsappApi,
    type WhatsAppLinkCode,
    type WhatsAppStatus,
} from "../../services/whatsappApi";
import {
    WHATSAPP_WELCOME,
    createWhatsAppMessage,
    type WhatsAppChatMessage,
} from "./whatsappUtils";

export interface UseWhatsAppConnectionOptions {
    onTransactionsChanged?: () => void | Promise<void>;
}

export function useWhatsAppConnection({
    onTransactionsChanged,
}: UseWhatsAppConnectionOptions = {}) {
    const [status, setStatus] = useState<WhatsAppStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [linkCode, setLinkCode] = useState<WhatsAppLinkCode | null>(null);
    const [generating, setGenerating] = useState(false);
    const [unlinking, setUnlinking] = useState(false);
    const [messages, setMessages] = useState<WhatsAppChatMessage[]>([
        WHATSAPP_WELCOME,
    ]);
    const [sending, setSending] = useState(false);
    const sendingRef = useRef(false);

    const refresh = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const next = await whatsappApi.status();
            setStatus(next);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Could not load WhatsApp status."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        whatsappApi
            .status()
            .then((next) => {
                if (!active) return;
                setStatus(next);
                setError(null);
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(
                    err instanceof Error
                        ? err.message
                        : "Could not load WhatsApp status."
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const generateCode = useCallback(async () => {
        setGenerating(true);
        try {
            const next = await whatsappApi.generateLinkCode();
            setLinkCode(next);
            toast.success("Link code ready", {
                id: "whatsapp-link-code",
                description: `Send "link ${next.code}" from your WhatsApp number. It expires in 15 minutes.`,
            });
            await refresh();
        } catch (err) {
            toast.error("Could not generate a link code", {
                id: "whatsapp-link-error",
                description:
                    err instanceof Error
                        ? err.message
                        : "Please try again.",
            });
        } finally {
            setGenerating(false);
        }
    }, [refresh]);

    const unlink = useCallback(async () => {
        setUnlinking(true);
        try {
            const next = await whatsappApi.unlink();
            setStatus(next);
            setLinkCode(null);
            toast.success("WhatsApp disconnected", {
                id: "whatsapp-unlinked",
                description:
                    "Your number can no longer read this account. Link it again anytime.",
            });
        } catch (err) {
            toast.error("Could not unlink WhatsApp", {
                id: "whatsapp-unlink-error",
                description:
                    err instanceof Error
                        ? err.message
                        : "Please try again.",
            });
        } finally {
            setUnlinking(false);
        }
    }, []);

    const send = useCallback(
        async (text: string) => {
            const trimmed = text.trim();
            if (!trimmed || sendingRef.current) return;

            sendingRef.current = true;
            setSending(true);
            setMessages((prev) => [
                ...prev,
                createWhatsAppMessage("user", trimmed),
            ]);

            try {
                const result = await whatsappApi.simulate(trimmed);
                setMessages((prev) => [
                    ...prev,
                    createWhatsAppMessage("bot", result.reply),
                ]);

                if (result.action?.type === "transaction-created") {
                    toast.success("Transaction added from WhatsApp", {
                        id: "whatsapp-transaction-created",
                        description: `${result.action.transaction.title} \u00B7 ${result.action.transaction.category}`,
                    });
                    await onTransactionsChanged?.();
                }
            } catch (err) {
                const description =
                    err instanceof Error
                        ? err.message
                        : "Please try again.";
                toast.error("WhatsApp bot unavailable", {
                    id: "whatsapp-sim-error",
                    description,
                });
                setMessages((prev) => [
                    ...prev,
                    createWhatsAppMessage(
                        "bot",
                        "I could not process that just now. Please try again in a moment."
                    ),
                ]);
            } finally {
                sendingRef.current = false;
                setSending(false);
            }
        },
        [onTransactionsChanged]
    );

    const clearChat = useCallback(() => {
        setMessages([{ ...WHATSAPP_WELCOME, createdAt: Date.now() }]);
        toast.success("Simulator cleared", {
            id: "whatsapp-sim-cleared",
        });
    }, []);

    return {
        status,
        loading,
        error,
        linkCode,
        generating,
        unlinking,
        messages,
        sending,
        refresh,
        generateCode,
        unlink,
        send,
        clearChat,
    };
}
