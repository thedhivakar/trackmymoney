import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import type { AuthUser, UserRole } from "../types/finance";

export interface LoginPageProps {
    onLogin: (
        username: string,
        password: string,
        role?: UserRole
    ) => Promise<AuthUser>;
    initialRole?: UserRole;
}

type SignInRole = "user" | "admin";

const ROLE_OPTIONS: Array<{
    id: SignInRole;
    label: string;
    icon: React.ReactNode;
}> = [
    { id: "user", label: "Member", icon: <UserRound className="h-3.5 w-3.5" /> },
    {
        id: "admin",
        label: "Administrator",
        icon: <ShieldCheck className="h-3.5 w-3.5" />,
    },
];

export const LoginPage: React.FC<LoginPageProps> = ({
    onLogin,
    initialRole = "user",
}) => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [signInRole, setSignInRole] = useState<SignInRole>(
        initialRole === "admin" ? "admin" : "user"
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const account = await onLogin(
                username.trim().toLowerCase(),
                password,
                signInRole
            );

            toast.success(
                account.role === "admin"
                    ? "Welcome back, administrator!"
                    : "Welcome back!",
                {
                    description:
                        account.role === "admin"
                            ? "Opening the admin console."
                            : "You are now signed in.",
                }
            );

            // Role-aware redirect. The authenticated route tree also
            // redirects /login and /admin/login, but navigating here makes
            // the destination deterministic right after sign-in.
            navigate(account.role === "admin" ? "/admin" : "/overview", {
                replace: true,
            });
        } catch (err) {
            toast.error("Login failed", {
                description:
                    err instanceof Error
                        ? err.message
                        : "Invalid username or password.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="font-inter flex min-h-screen items-center justify-center bg-[#FAF8F3] px-4 py-10 text-[#1d1809] antialiased">
            <div className="w-full max-w-md rounded-2xl border border-[#ece3c6] bg-[#FCFBF7] p-7 shadow-[0_8px_24px_rgba(29,24,9,0.05)]">
                <div className="mb-6 text-center">
                    <Link
                        to="/"
                        className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-[#9a6300] text-sm font-bold text-white shadow-xs"
                    >
                        ₹
                    </Link>
                    <h1 className="text-xl font-extrabold tracking-tight text-[#1d1809]">
                        {signInRole === "admin"
                            ? "Administrator sign in"
                            : "Log in to your account"}
                    </h1>
                    <p className="mt-1 text-xs text-[#70674f]">
                        {signInRole === "admin"
                            ? "Use your admin credentials to open the console."
                            : "Enter your username and password to continue."}
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Choose sign-in role"
                    className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-[#ece3c6] bg-[#F6F1E4] p-1"
                >
                    {ROLE_OPTIONS.map((option) => {
                        const active = signInRole === option.id;

                        return (
                            <button
                                key={option.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setSignInRole(option.id)}
                                className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[11px] font-semibold transition ${
                                    active
                                        ? "border border-[#E8C66A] bg-[#FDF3D7] text-[#9A6B0A] shadow-sm"
                                        : "border border-transparent text-[#70674f] hover:bg-white/60 hover:text-[#1d1809]"
                                }`}
                            >
                                <span
                                    className={
                                        active
                                            ? "text-[#9A6B0A]"
                                            : "text-[#9A6B0A]"
                                    }
                                >
                                    {option.icon}
                                </span>
                                {option.label}
                            </button>
                        );
                    })}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                    <div>
                        <label
                            htmlFor="login-username"
                            className="mb-1.5 block font-semibold text-[#1d1809]"
                        >
                            Username
                        </label>
                        <input
                            id="login-username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="your_username"
                            autoComplete="username"
                            required
                            disabled={submitting}
                            className="h-10 w-full rounded-xl border border-[#e5dec9] bg-white px-3.5 text-[#1d1809] placeholder-[#b5ad98] focus:border-[#9a6300] focus:outline-none disabled:opacity-60"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="login-password"
                            className="mb-1.5 block font-semibold text-[#1d1809]"
                        >
                            Password
                        </label>
                        <div className="relative flex items-center">
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                autoComplete="current-password"
                                required
                                disabled={submitting}
                                className="h-10 w-full rounded-xl border border-[#e5dec9] bg-white pr-14 pl-3.5 text-[#1d1809] placeholder-[#b5ad98] focus:border-[#9a6300] focus:outline-none disabled:opacity-60"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-3 cursor-pointer text-[#70674f] transition hover:text-[#1d1809]"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 h-10 w-full cursor-pointer rounded-full bg-[#9a6300] px-6 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting
                            ? "Signing in..."
                            : signInRole === "admin"
                              ? "Open admin console"
                              : "Log In"}
                    </button>
                </form>

                <p className="mt-5 text-center text-xs text-[#70674f]">
                    Don&apos;t have an account?{" "}
                    <Link
                        to="/signup"
                        className="font-semibold text-[#9a6300] hover:underline"
                    >
                        Sign up
                    </Link>
                </p>

                <p className="mt-3 border-t border-[#efe8d6] pt-3 text-center text-[10.5px] text-[#8a8168]">
                    {signInRole === "admin" ? (
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-1 font-semibold text-[#9a6300] hover:underline"
                        >
                            <UserRound className="h-3 w-3" />
                            Sign in as a member instead
                        </Link>
                    ) : (
                        <Link
                            to="/admin/login"
                            className="inline-flex items-center gap-1 font-semibold text-[#9a6300] hover:underline"
                        >
                            <ShieldCheck className="h-3 w-3" />
                            Administrator? Open admin sign-in
                        </Link>
                    )}
                </p>
            </div>
        </div>
    );
};

export default LoginPage;