import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import type { AuthUser, UserRole } from "../types/finance";
import LoadingSpinner from "../components/ui/LoadingSpinner";

export interface LoginPageProps {
    onLogin: (
        username: string,
        password: string,
        role?: UserRole
    ) => Promise<AuthUser>;
    initialRole?: UserRole;
}

type SignInRole = "user" | "admin";

type FieldErrors = {
    username?: string;
    password?: string;
};

export const LoginPage: React.FC<LoginPageProps> = ({
    onLogin,
    initialRole = "user",
}) => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const signInRole: SignInRole = initialRole === "admin" ? "admin" : "user";
    const [errors, setErrors] = useState<FieldErrors>({});

    const validate = () => {
        const cleanUsername = username.trim().toLowerCase();
        const nextErrors: FieldErrors = {};

        if (!cleanUsername) {
            nextErrors.username = "Username is required.";
        } else if (cleanUsername.length < 3) {
            nextErrors.username = "Username must be at least 3 characters.";
        }

        if (!password) {
            nextErrors.password = "Password is required.";
        } else if (password.length < 6) {
            nextErrors.password = "Password must be at least 6 characters.";
        }

        setErrors(nextErrors);
        return { nextErrors, cleanUsername };
    };

    const clearFieldError = (field: keyof FieldErrors) => {
        setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const { nextErrors, cleanUsername } = validate();
        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        setSubmitting(true);
        try {
            const account = await onLogin(cleanUsername, password, signInRole);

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
                            ? "Use your admin credentials to continue."
                            : "Enter your username and password to continue."}
                    </p>
                </div>

                {signInRole === "admin" && (
                    <p className="mb-4 rounded-xl border border-[#F4E3B2] bg-[#FDF9EE] px-3 py-2 text-[11px] text-[#8A6A1F]">
                        Administrator access. Not an admin?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-[#9a6300] hover:underline"
                        >
                            Go to member login
                        </Link>
                    </p>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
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
                            onChange={(e) => {
                                setUsername(e.target.value);
                                clearFieldError("username");
                            }}
                            placeholder="Enter your username"
                            autoComplete="username"
                            disabled={submitting}
                            aria-invalid={Boolean(errors.username)}
                            aria-describedby={
                                errors.username ? "login-username-error" : undefined
                            }
                            className={`h-10 w-full rounded-xl border bg-white px-3.5 text-[#1d1809] placeholder-[#b5ad98] focus:outline-none disabled:opacity-60 ${
                                errors.username
                                    ? "border-[#dc2626] focus:border-[#dc2626]"
                                    : "border-[#e5dec9] focus:border-[#9a6300]"
                            }`}
                        />
                        {errors.username && (
                            <p
                                id="login-username-error"
                                className="mt-1.5 text-[11px] text-[#dc2626]"
                            >
                                {errors.username}
                            </p>
                        )}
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
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    clearFieldError("password");
                                }}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                disabled={submitting}
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={
                                    errors.password ? "login-password-error" : undefined
                                }
                                className={`h-10 w-full rounded-xl border bg-white pr-14 pl-3.5 text-[#1d1809] placeholder-[#b5ad98] focus:outline-none disabled:opacity-60 ${
                                    errors.password
                                        ? "border-[#dc2626] focus:border-[#dc2626]"
                                        : "border-[#e5dec9] focus:border-[#9a6300]"
                                }`}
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
                        {errors.password && (
                            <p
                                id="login-password-error"
                                className="mt-1.5 text-[11px] text-[#dc2626]"
                            >
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 h-10 w-full cursor-pointer rounded-full bg-[#9a6300] px-6 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <span className="inline-flex items-center justify-center gap-2">
                                <LoadingSpinner
                                    label=""
                                    className="gap-0"
                                    spinnerClassName="h-3.5 w-3.5 text-white"
                                />
                                Signing in...
                            </span>
                        ) : signInRole === "admin" ? (
                            "Open admin console"
                        ) : (
                            "Log In"
                        )}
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
                {signInRole !== "admin" && (
                    <p className="mt-2 text-center text-[11px] text-[#A8A29E]">
                        Administrator?{" "}
                        <Link
                            to="/admin/login"
                            className="font-medium text-[#78716C] underline-offset-2 hover:text-[#9a6300] hover:underline"
                        >
                            Sign in here
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
