import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { coachApi } from "../../services/coachApi";
import type { CoachHistoryMessage } from "../../services/coachApi";
import type { Transaction } from "../../types/finance";
import {
    buildCoachContext,
    createCoachMessage,
    loadCoachMessages,
    persistCoachMessages,
} from "./coachUtils";

export function useMoneyCoach(transactions: Transaction[]) {
    const [messages, setMessages] = useState(() => loadCoachMessages());
    const [sending, setSending] = useState(false);
    const sendingRef = useRef(false);

    useEffect(() => {
        persistCoachMessages(messages);
    }, [messages]);

    const send = useCallback(
        async (text: string) => {
            const trimmed = text.trim();
            if (!trimmed || sendingRef.current) return;

            sendingRef.current = true;
            setSending(true);

            const history: CoachHistoryMessage[] = messages
                .slice(-10)
                .map((message) => ({
                    role: message.role,
                    content: message.content,
                }));

            setMessages((prev) => [
                ...prev,
                createCoachMessage("user", trimmed),
            ]);

            try {
                const context = buildCoachContext(transactions);
                const result = await coachApi.chat(trimmed, history, context);
                const reply =
                    result.reply ||
                    "I could not find an answer. Try asking about this month's spending.";

                setMessages((prev) => [
                    ...prev,
                    createCoachMessage("assistant", reply),
                ]);

                if (result.degraded) {
                    toast.info("Money Coach is in offline mode", {
                        id: "coach-offline",
                        description:
                            "Add an AI provider key on the server to enable deeper answers.",
                    });
                }
            } catch (error) {
                const description =
                    error instanceof Error
                        ? error.message
                        : "Please check your connection and try again.";
                toast.error("Money Coach unavailable", {
                    id: "coach-error",
                    description,
                });
                setMessages((prev) => [
                    ...prev,
                    createCoachMessage(
                        "assistant",
                        "I could not reach the coach just now. Your transaction data is safe \u2014 please try again in a moment."
                    ),
                ]);
            } finally {
                sendingRef.current = false;
                setSending(false);
            }
        },
        [messages, transactions]
    );

    const clear = useCallback(() => {
        setMessages([]);
        toast.success("Coach conversation cleared", {
            id: "coach-cleared",
        });
    }, []);

    return { messages, sending, send, clear };
}
