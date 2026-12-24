import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

const HIGHLIGHTS = [
    "Track expenses, budgets, goals and bills in one calm place",
    "Get answers and summaries right on WhatsApp",
    "Your data stays private to your account",
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
    title,
    subtitle,
    children,
    footer,
}) => (
    <div className="font-inter flex min-h-screen items-stretch bg-[#FAF8F3] text-[#1d1809] antialiased">
        {/* Brand panel */}
        <aside className="relative hidden w-[44%] max-w-[560px] flex-col justify-between overflow-hidden bg-[#1d1809] px-12 py-12 text-white lg:flex">
            <div
                className="pointer-events-none absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full opacity-30 blur-3xl"
                style={{ background: "radial-gradient(circle, #d4a017 0%, transparent 70%)" }}
            />
            <div
                className="pointer-events-none absolute -bottom-40 -left-24 h-[380px] w-[380px] rounded-full opacity-20 blur-3xl"
                style={{ background: "radial-gradient(circle, #f6d365 0%, transparent 70%)" }}
            />

            <Link to="/" className="relative z-10 inline-flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#d4a017] text-base font-bold text-[#1d1809]">
                    ₹
                </span>
                <span className="text-lg font-bold tracking-tight">TrackMyMoney</span>
            </Link>

            <div className="relative z-10 my-auto max-w-md">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-[#f3d78b]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Your money, made simple
                </span>
                <h2 className="mt-6 text-[40px] leading-[1.12] font-extrabold tracking-[-0.03em]">
                    Know every rupee.{" "}
                    <span className="text-[#f3d78b]">Grow what&apos;s left.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-white/65">
                    A clean home for your transactions, budgets, savings goals and reports —
                    with WhatsApp and an AI savings assistant by your side.
                </p>

                <ul className="mt-9 space-y-3.5">
                    {HIGHLIGHTS.map((text) => (
                        <li key={text} className="flex items-start gap-3 text-[13px] text-white/85">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f3d78b]" />
                            <span>{text}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-[11px] text-white/45">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure sign-in · Encrypted passwords · Private by default
            </div>
        </aside>

        {/* Form panel */}
        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
            <div className="w-full max-w-[420px]">
                <Link
                    to="/"
                    className="mx-auto mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-[#9a6300] text-base font-bold text-white shadow-[0_8px_20px_rgba(154,99,0,0.2)] lg:hidden"
                >
                    ₹
                </Link>

                <div className="mb-7">
                    <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.025em] text-[#1d1809]">
                        {title}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-[#70674f]">{subtitle}</p>
                </div>

                <div className="rounded-2xl border border-[#ece3c6] bg-white p-6 shadow-[0_12px_36px_rgba(29,24,9,0.06)] sm:p-7">
                    {children}
                </div>

                {footer && (
                    <div className="mt-6 space-y-2 text-center text-[13px] text-[#70674f]">
                        {footer}
                    </div>
                )}
            </div>
        </main>
    </div>
);

export default AuthLayout;
