import React, { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import type { AuthUser } from "../types/finance";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import GoogleSignInButton from "../components/GoogleSignInButton";
import AuthLayout from "../components/auth/AuthLayout";
import AuthField from "../components/auth/AuthField";

export interface SignupPageProps {
    onRegister: (
        name: string,
        username: string,
        password: string
    ) => Promise<AuthUser>;
    onGoogleLogin: (credential: string) => Promise<AuthUser>;
}

const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;

type FieldErrors = {
    username?: string;
    password?: string;
};

export const SignupPage: React.FC<SignupPageProps> = ({ onRegister, onGoogleLogin }) => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});

    const validate = () => {
        const cleanUsername = username.trim().toLowerCase();
        const nextErrors: FieldErrors = {};
        if (!cleanUsername) nextErrors.username = "Username is required.";
        else if (!USERNAME_REGEX.test(cleanUsername)) {
            nextErrors.username =
                "Use 3–30 characters: letters, numbers, dots, underscores or hyphens.";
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
                toast.success("Account ready!", {
                    description: "Signed in with Google.",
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
            await onRegister(cleanUsername, cleanUsername, password);
            toast.success("Account created!", {
                description: "Welcome to Track My Money.",
            });
        } catch (err) {
            toast.error("Signup failed", {
                description: err instanceof Error ? err.message : "Please try again.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Start tracking in under a minute. No email or extra setup needed."
            footer={
                <p>
                    Already have an account?{" "}
                    <Link to="/login" className="font-semibold text-[#9a6300] hover:underline">
                        Log in
                    </Link>
                </p>
            }
        >
            <GoogleSignInButton
                mode="signup"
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

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <AuthField
                    id="signup-username"
                    label="Username"
                    value={username}
                    onChange={(val) => {
                        setUsername(val);
                        clearFieldError("username");
                    }}
                    placeholder="Choose a username"
                    autoComplete="username"
                    error={errors.username}
                    disabled={submitting}
                    hint="3–30 characters · letters, numbers, . _ -"
                />

                <AuthField
                    id="signup-password"
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(val) => {
                        setPassword(val);
                        clearFieldError("password");
                    }}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    error={errors.password}
                    disabled={submitting}
                    hint="At least 6 characters"
                />

                <ul className="space-y-1.5 pt-1 text-[12px] text-[#70674f]">
                    <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#9a6300]" />
                        Your budgets, goals and reports are ready right away
                    </li>
                    <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#9a6300]" />
                        Connect WhatsApp to check your data anytime
                    </li>
                </ul>

                <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9a6300] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? (
                        <LoadingSpinner
                            label="Creating account..."
                            className="gap-2"
                            spinnerClassName="h-4 w-4 text-white"
                        />
                    ) : (
                        <>
                            Create account
                            <ArrowRight className="h-4 w-4" />
                        </>
                    )}
                </button>
            </form>
        </AuthLayout>
    );
};

export default SignupPage;
