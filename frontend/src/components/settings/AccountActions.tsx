import React, { useState } from "react";
import { LogOut, RotateCcw, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export interface AccountActionsProps {
    onResetPreferences: () => void;
    onLogout: () => Promise<void> | void;
}

export const AccountActions: React.FC<AccountActionsProps> = ({
    onResetPreferences,
    onLogout,
}) => {
    const [signingOut, setSigningOut] = useState(false);

    const handleLogout = async () => {
        setSigningOut(true);
        try {
            await onLogout();
            toast.success("Signed out", {
                description: "See you again soon.",
            });
        } catch (err) {
            toast.error("Could not sign out", {
                description:
                    err instanceof Error ? err.message : "Please try again.",
            });
        } finally {
            setSigningOut(false);
        }
    };

    return (
        <section className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#F4F0E6] text-[#9A6B0A]">
                    <ShieldAlert className="h-4 w-4" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-[#1C1917]">
                        Account actions
                    </h2>
                    <p className="text-[10.5px] text-[#78716C]">
                        Device preferences and session
                    </p>
                </div>
            </div>

            <div className="mt-4 space-y-2.5">
                <button
                    type="button"
                    onClick={onResetPreferences}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] text-xs font-semibold text-[#1C1917] transition hover:bg-[#F4F0E6]"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset device preferences</span>
                </button>

                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={signingOut}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#F6D5D2] bg-[#FCEAEA] text-xs font-semibold text-[#C8372D] transition hover:bg-[#F9DAD7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                </button>
            </div>

            <p className="mt-3 text-[10px] leading-relaxed text-[#A8A29E]">
                Device preferences are stored in this browser. Your account
                data stays safe after signing out.
            </p>
        </section>
    );
};

export default AccountActions;
