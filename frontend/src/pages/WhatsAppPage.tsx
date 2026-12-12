import React, { useCallback } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { WhatsAppHeader } from "../components/whatsapp/WhatsAppHeader";
import { WhatsAppStatCards } from "../components/whatsapp/WhatsAppStatCards";
import { WhatsAppConnectionCard } from "../components/whatsapp/WhatsAppConnectionCard";
import { WhatsAppSimulator } from "../components/whatsapp/WhatsAppSimulator";
import { WhatsAppCommandReference } from "../components/whatsapp/WhatsAppCommandReference";
import { WhatsAppSetupGuide } from "../components/whatsapp/WhatsAppSetupGuide";
import { useWhatsAppConnection } from "../components/whatsapp/useWhatsAppConnection";

export interface WhatsAppPageProps {
    onTransactionsChanged?: () => void | Promise<void>;
}

export const WhatsAppPage: React.FC<WhatsAppPageProps> = ({
    onTransactionsChanged,
}) => {
    const handleTransactionsChanged = useCallback(async () => {
        await onTransactionsChanged?.();
    }, [onTransactionsChanged]);

    const {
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
    } = useWhatsAppConnection({
        onTransactionsChanged: handleTransactionsChanged,
    });

    return (
        <div className="font-inter space-y-5 p-6 text-stone-900 sm:p-8">
            <WhatsAppHeader status={status} />

            <WhatsAppStatCards status={status} loading={loading} />

            {error && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F3C7C3] bg-[#FCEAEA] px-4 py-3">
                    <p className="flex items-center gap-2 text-[11.5px] font-medium text-[#C8372D]">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        {error}
                    </p>
                    <button
                        type="button"
                        onClick={() => void refresh()}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#F3C7C3] bg-white px-3 text-[11px] font-semibold text-[#C8372D] transition hover:bg-[#F9DCDC]"
                    >
                        <RefreshCw className="h-3 w-3" />
                        Retry
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <WhatsAppConnectionCard
                    status={status}
                    linkCode={linkCode}
                    loading={loading}
                    generating={generating}
                    unlinking={unlinking}
                    onGenerate={() => void generateCode()}
                    onUnlink={() => void unlink()}
                />
                <WhatsAppSimulator
                    messages={messages}
                    sending={sending}
                    connected={Boolean(status?.connected)}
                    onSend={(message) => void send(message)}
                    onClear={clearChat}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <WhatsAppCommandReference />
                <WhatsAppSetupGuide status={status} />
            </div>
        </div>
    );
};

export default WhatsAppPage;
