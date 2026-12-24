import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { authApi, API_BASE } from "../services/authApi";

declare global {
    interface Window {
        google?: {
            accounts?: {
                id?: {
                    initialize: (options: {
                        client_id: string;
                        callback: (response: { credential?: string }) => void;
                    }) => void;
                    renderButton: (
                        parent: HTMLElement,
                        options: Record<string, string | number | boolean>
                    ) => void;
                };
            };
        };
    }
}

export interface GoogleSignInButtonProps {
    mode?: "login" | "signup";
    onCredential: (credential: string) => Promise<unknown>;
    disabled?: boolean;
}

const GoogleIcon: React.FC = () => (
    <svg viewBox="0 0 48 48" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
);

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
    mode = "login",
    onCredential,
    disabled = false,
}) => {
    const gisRef = useRef<HTMLDivElement | null>(null);
    const [config, setConfig] = useState<{
        enabled: boolean;
        mode: "redirect" | "gis" | "none";
        clientId: string;
    }>({ enabled: false, mode: "none", clientId: "" });

    useEffect(() => {
        let active = true;
        authApi
            .googleConfig()
            .then((data) => {
                if (active) setConfig(data);
            })
            .catch(() => {
                if (active) setConfig({ enabled: false, mode: "none", clientId: "" });
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!config.enabled || config.mode !== "gis" || !config.clientId) return;

        const init = () => {
            if (!window.google?.accounts?.id || !gisRef.current) return;
            gisRef.current.innerHTML = "";
            window.google.accounts.id.initialize({
                client_id: config.clientId,
                callback: async ({ credential }) => {
                    if (!credential) return;
                    try {
                        await onCredential(credential);
                    } catch (err) {
                        toast.error("Google sign-in failed", {
                            description:
                                err instanceof Error ? err.message : "Please try again.",
                        });
                    }
                },
            });
            window.google.accounts.id.renderButton(gisRef.current, {
                theme: "outline",
                size: "large",
                shape: "pill",
                text: mode === "signup" ? "signup_with" : "continue_with",
                width: 360,
            });
        };

        const existing = document.querySelector('script[data-google-gsi="true"]') as HTMLScriptElement | null;
        if (existing) {
            if (window.google?.accounts?.id) init();
            else existing.addEventListener("load", init, { once: true });
            return () => existing.removeEventListener("load", init);
        }

        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.dataset.googleGsi = "true";
        script.onload = init;
        document.head.appendChild(script);
        return () => {
            script.onload = null;
        };
    }, [config, mode, onCredential]);

    if (config.enabled && config.mode === "gis") {
        return (
            <div className="flex min-h-[44px] justify-center" ref={gisRef}>
                <span className="self-center text-[11px] text-[#A8A29E]">
                    Loading Google sign-in...
                </span>
            </div>
        );
    }

    const handleClick = () => {
        if (config.mode === "redirect") {
            window.location.href = `${API_BASE}/api/auth/google/start`;
            return;
        }
        toast.error("Google sign-in is not configured", {
            description:
                "Add GOOGLE_CLIENT_ID (and GOOGLE_CLIENT_SECRET for redirect flow) to the backend .env file.",
        });
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#e5dec9] bg-[#FCFBF7] px-5 text-sm font-semibold text-[#1d1809] transition hover:border-[#d4a017] hover:bg-[#fffdf6] disabled:cursor-not-allowed disabled:opacity-60"
        >
            <GoogleIcon />
            {mode === "signup" ? "Sign up with Google" : "Continue with Google"}
        </button>
    );
};

export default GoogleSignInButton;
