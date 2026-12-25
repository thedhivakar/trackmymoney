import React from "react";
import { Link } from "react-router-dom";
import {
    ArrowDownRight,
    ArrowUpRight,
    CheckCircle2,
    ChartNoAxesCombined,
    ShieldCheck,
    Sparkles,
    Wallet,
} from "lucide-react";

export interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

const HIGHLIGHTS = [
    "See spending, saving, and bills in one clear view",
    "Set goals and follow your progress over time",
    "Ask for a quick money update on WhatsApp",
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
    title,
    subtitle,
    children,
    footer,
}) => (
    <div className="font-inter flex min-h-screen items-stretch bg-[#FAF8F3] text-[#1d1809] antialiased">
        {/* Illustration and product copy; auth forms remain in the adjacent panel. */}
        <aside className="relative hidden w-[44%] max-w-[560px] flex-col justify-between overflow-hidden border-r border-[#EAE5DA] bg-[#F3F5EE] px-10 py-10 text-[#1C1917] xl:px-12 xl:py-12 lg:flex">
            <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-[380px] w-[380px] rounded-full bg-[#DDE9D8] opacity-70 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-28 h-[420px] w-[420px] rounded-full bg-[#F4E3B2] opacity-35 blur-3xl" />

            <Link to="/" className="relative z-10 inline-flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#9A6B0A] text-base font-bold text-white shadow-sm">₹</span>
                <span className="text-lg font-bold tracking-tight">TrackMyMoney</span>
            </Link>

            <div className="relative z-10 my-8 max-w-md">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#DFE6D9] bg-white/75 px-3 py-1.5 text-[11px] font-semibold text-[#55714F]">
                    <Sparkles className="h-3.5 w-3.5" />
                    A clearer view of your money
                </span>
                <h2 className="mt-5 text-[38px] leading-[1.1] font-extrabold tracking-[-0.04em] text-[#1C1917]">
                    Make room for what matters.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#686C61]">
                    Keep everyday spending, upcoming payments, and savings goals together in one calm workspace.
                </p>

                <div className="mt-7 rounded-3xl border border-white bg-white/85 p-4 shadow-[0_18px_45px_rgba(40,55,38,0.09)] sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E8F0E3] text-[#315B40]"><Wallet className="h-4 w-4" /></span>
                            <div>
                                <p className="text-xs font-bold text-[#1C1917]">Your money overview</p>
                                <p className="mt-0.5 text-[10px] text-[#8A8D83]">Income · spending · progress</p>
                            </div>
                        </div>
                        <ChartNoAxesCombined className="h-5 w-5 text-[#9A6B0A]" />
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2.5">
                        <div className="rounded-xl bg-[#F4F7F1] p-2.5">
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#0B6B4A]" />
                            <p className="mt-2 text-[9px] font-medium text-[#7D8377]">Money in</p>
                            <div className="mt-1.5 h-1.5 w-4/5 rounded-full bg-[#9DC5A8]" />
                        </div>
                        <div className="rounded-xl bg-[#FBF3EF] p-2.5">
                            <ArrowDownRight className="h-3.5 w-3.5 text-[#B65C50]" />
                            <p className="mt-2 text-[9px] font-medium text-[#7D8377]">Money out</p>
                            <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-[#E1A69C]" />
                        </div>
                        <div className="rounded-xl bg-[#FBF7E9] p-2.5">
                            <ChartNoAxesCombined className="h-3.5 w-3.5 text-[#9A6B0A]" />
                            <p className="mt-2 text-[9px] font-medium text-[#7D8377]">Goals</p>
                            <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-[#E2C56D]" />
                        </div>
                    </div>
                    <div className="mt-3 flex h-[74px] items-end gap-2 rounded-xl bg-[#F8F9F6] px-3 py-2.5" aria-hidden="true">
                        {[34, 48, 41, 67, 54, 78, 63, 88, 72, 96, 79, 100].map((height, index) => (
                            <span key={index} className={`flex-1 rounded-t-sm ${index === 9 ? "bg-[#9A6B0A]" : "bg-[#C9D8C2]"}`} style={{ height: `${height}%` }} />
                        ))}
                    </div>
                </div>

                <ul className="mt-7 space-y-2.5">
                    {HIGHLIGHTS.map((text) => (
                        <li key={text} className="flex items-start gap-2.5 text-[12px] text-[#4F594D]">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#63815C]" />
                            <span>{text}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-[10.5px] text-[#7D8377]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#63815C]" />
                Secure sign-in · Private by default
            </div>
        </aside>

        {/* Keep the existing login/signup form layout and content unchanged. */}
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
