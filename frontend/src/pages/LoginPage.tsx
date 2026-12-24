import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, LockKeyhole, UserRound } from "lucide-react";
import { toast } from "sonner";
import type { AuthUser, UserRole } from "../types/finance";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import GoogleSignInButton from "../components/GoogleSignInButton";
import AuthLayout from "../components/auth/AuthLayout";
import AuthField from "../components/auth/AuthField";

export interface LoginPageProps {
    onLogin: (
        username: string,
        password: string,
        role?: UserRole
    ) => Promise<AuthUser>;
    onGoogleLogin: (credential: string) => Promise<AuthUser>;
    initialRole?: UserRole;
}

type SignInRole = "user" | "admin";

type FieldErrors = {
    username?: string;
    password?: string;
};

export const LoginPage: React.FC<LoginPageProps> = ({
    onLogin,
    onGoogleLogin,
    initialRole = "user",
}) => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const signInRole: SignInRole = initialRole === "admin" ? "admin" : "user";
    const [errors, setErrors] = useState<FieldErrors>({});

    useEffect(() => {
        const error = searchParams.get("error");
        if (error === "google_state" || error === "google_token") {
            toast.error("Google sign-in failed", {
                description: "Please try again or use your username and password.",
            });
            navigate("/login", { replace: true });
        } else if (searchParams.get("reset") === "1") {
            toast.success("Password updated", {
                description: "Sign in with your new password.",
            });
            navigate("/login", { replace: true });
        }
    }, [navigate, searchParams]);

    const validate = () => {
        const cleanUsername = username.trim().toLowerCase();
        const nextErrors: FieldErrors = {};
        if (!cleanUsername) nextErrors.username = "Username is required.";
        else if (cleanUsername.length < 3) {
            nextErrors.username = "Username must be at least 3 characters.";
        }
        if (!password) nextErrors.password = "Password is required.";
        else if (password.length < 6) {
            nextErrors.password = "Password must be at least 6 characters.";
        }
        setErrors(nextErrors);
        return { nextErrors, cleanUsername };
    };

    const clearFieldError = (field: keyof FieldErrors) =>
        setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

    const handleGoogleCredential = useCallback(
        async (credential: string) => {
            setSubmitting(true);
            try {
                const account = await onGoogleLogin(credential);
                toast.success("Welcome back!", {
                    description: "You are now signed in with Google.",
                });
                navigate(account.role === "admin" ? "/admin" : "/overview", {
                    replace: true,
                });
            } finally {
                setSubmitting(false);
            }
        },
        [navigate, onGoogleLogin]
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const { nextErrors, cleanUsername } = validate();
        if (Object.keys(nextErrors).length > 0) return;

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
                            : "Your dashboard is ready.",
                }
            );
            navigate(account.role === "admin" ? "/admin" : "/overview", {
                replace: true,
            });
        } catch (err) {
            toast.error("Login failed", {
                description:
                    err instanceof Error ? err.message : "Invalid username or password.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title={signInRole === "admin" ? "Administrator sign in" : "Welcome back"}
            subtitle={
                signInRole === "admin"
                    ? "Use your admin credentials to open the console."
                    : "Sign in to pick up right where you left off."
            }
            footer={
                <>
                    <p>
                        Don&apos;t have an account?{" "}
                        <Link
                            to="/signup"
                            className="font-semibold text-[#9a6300] hover:underline"
                        >
                            Create one
                        </Link>
                    </p>
                    {signInRole !== "admin" && (
                        <p className="text-xs text-[#9a9180]">
                            Administrator?{" "}
                            <Link
                                to="/admin/login"
                                className="font-medium text-[#70674f] hover:text-[#9a6300] hover:underline"
                            >
                                Admin sign in
                            </Link>
                        </p>
                    )}
                </>
            }
        >
            {signInRole === "admin" ? (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#f1e2b8] bg-[#fdf9ec] px-3.5 py-3 text-[12px] text-[#8a6a1f]">
                    <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        Administrator access only. Not an admin?{" "}
                        <Link to="/login" className="font-semibold underline">
                            Go to member login
                        </Link>
                    </span>
                </div>
            ) : (
                <div className="mb-5">
                    <GoogleSignInButton
                        mode="login"
                        onCredential={handleGoogleCredential}
                        disabled={submitting}
                    />
                    <div className="my-5 flex items-center gap-3">
                        <div className="h-px flex-1 bg-[#eee7d7]" />
                        <span className="text-[11px] font-medium tracking-wide text-[#9a9180] uppercase">
                            or with username
                        </span>
                        <div className="h-px flex-1 bg-[#eee7d7]" />
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <AuthField
                    id="login-username"
                    label="Username"
                    value={username}
                    onChange={(val) => {
                        setUsername(val);
                        clearFieldError("username");
                    }}
                    placeholder="Enter your username"
                    autoComplete="username"
                    error={errors.username}
                    disabled={submitting}
                />

                <div>
                    <AuthField
                        id="login-password"
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(val) => {
                            setPassword(val);
                            clearFieldError("password");
                        }}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        error={errors.password}
                        disabled={submitting}
                    />
                    {signInRole !== "admin" && (
                        <div className="mt-2 text-right">
                            <Link
                                to="/forgot-password"
                                className="text-[12px] font-semibold text-[#9a6300] hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9a6300] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? (
                        <LoadingSpinner
                            label="Signing in..."
                            className="gap-2"
                            spinnerClassName="h-4 w-4 text-white"
                        />
                    ) : (
                        <>
                            {signInRole === "admin" ? "Open admin console" : "Log in"}
                            <ArrowRight className="h-4 w-4" />
                        </>
                    )}
                </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-4 border-t border-[#f0eadc] pt-4 text-[11px] text-[#9a9180]">
                <span className="inline-flex items-center gap-1.5">
                    <UserRound className="h-3.5 w-3.5" /> Private account
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <LockKeyhole className="h-3.5 w-3.5" /> Encrypted password
                </span>
            </div>
        </AuthLayout>
    );
};

export default LoginPage;
