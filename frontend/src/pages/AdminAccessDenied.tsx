import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert, ShieldCheck } from "lucide-react";

export const AdminAccessDenied: React.FC = () => (
    <div className="page-container font-inter flex min-h-[70vh] items-center justify-center py-10">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#EAE5DA] bg-white text-center shadow-[0_20px_50px_-24px_rgba(31,27,22,0.35)]">
            <div className="relative overflow-hidden bg-[#FDF3D7] px-6 py-8 text-[#9A6B0A]">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-[#FCEBBE] blur-3xl"
                />
                <span className="relative mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FCEBBE] text-[#9A6B0A]">
                    <ShieldAlert className="h-6 w-6" />
                </span>
                <h1 className="relative mt-3 text-lg font-bold tracking-tight">
                    Administrator access required
                </h1>
                <p className="relative mx-auto mt-1 max-w-xs text-[11.5px] leading-relaxed text-[#9A6B0A]/80">
                    This console is restricted to administrator accounts. You
                    are signed in as a member, so the page stayed locked.
                </p>
            </div>

            <div className="space-y-3 px-6 py-6">
                <p className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] px-3 py-2 text-[10.5px] text-[#78716C]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#9A6B0A]" />
                    Ask an existing administrator to promote your account.
                </p>

                <Link
                    to="/overview"
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] transition hover:bg-[#FCEBBE]"
                >
                    <ArrowLeft className="h-3.5 w-3.5 text-[#9A6B0A]" />
                    Back to my dashboard
                </Link>
            </div>
        </div>
    </div>
);

export default AdminAccessDenied;
