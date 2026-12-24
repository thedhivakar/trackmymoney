import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, KeyRound, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "../services/authApi";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import AuthLayout from "../components/auth/AuthLayout";
import AuthField from "../components/auth/AuthField";

export const ForgotPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<"request" | "reset">("request");
    const [identifier, setIdentifier] = useState("");
    const [code, setCode] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        const clean = identifier.trim().toLowerCase();
        if (!clean) {
            setErrors({ identifier: "Enter your username or email." });
            return;
        }
        setErrors({});
        setSubmitting(true);
        try {
            const result = await authApi.forgotPassword(clean);
            if (result.recoveryCode) {
                setRecoveryCode(result.recoveryCode);
                setCode(result.recoveryCode);
                toast.success("Recovery code generated", {
                    description: "Use the code below to set a new password.",
                });
            } else {
                toast.success("Recovery code sent", {
                    description: result.message,
                });
            }
            setStep("reset");
        } catch (err) {
            toast.error("Could not start recovery", {
                description: err instanceof Error ? err.message : "Please try again.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        const nextErrors: Record<string, string> = {};
        if (!code.trim()) nextErrors.code = "Enter your 6-digit recovery code.";
        if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
        if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSubmitting(true);
        try {
            await authApi.resetPassword(identifier.trim().toLowerCase(), code.trim(), password);
            toast.success("Password updated!", {
                description: "Sign in with your new password.",
            });
            navigate("/login?reset=1", { replace: true });
        } catch (err) {
            toast.error("Reset failed", {
                description: err instanceof Error ? err.message : "Please try again.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Reset your password"
            subtitle={
                step === "request"
                    ? "Enter your username or email and we'll generate a one-time recovery code."
                    : "Enter your recovery code and choose a new password."
            }
            footer={
                <p>
                    <Link
                        to="/login"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#9a6300] hover:underline"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to log in
                    </Link>
                </p>
            }
        >
            {step === "request" ? (
                <form onSubmit={handleRequest} noValidate className="space-y-4">
                    <AuthField
                        id="forgot-identifier"
                        label="Username or email"
                        value={identifier}
                        onChange={(val) => {
                            setIdentifier(val);
                            setErrors({});
                        }}
                        placeholder="e.g. thedhivakar"
                        autoComplete="username"
                        error={errors.identifier}
                        disabled={submitting}
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9a6300] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <LoadingSpinner
                                label="Generating code..."
                                className="gap-2"
                                spinnerClassName="h-4 w-4 text-white"
                            />
                        ) : (
                            <>
                                Get recovery code
                                <ArrowRight className="h-4 w-4" />
                            </>
                        )}
                    </button>
                </form>
            ) : (
                <form onSubmit={handleReset} noValidate className="space-y-4">
                    {recoveryCode && (
                        <div className="rounded-xl border border-[#f1e2b8] bg-[#fdf9ec] p-3.5">
                            <div className="flex items-center gap-2 text-[12px] font-semibold text-[#8a6a1f]">
                                <MailCheck className="h-4 w-4" />
                                Your one-time recovery code (expires in 15 min)
                            </div>
                            <p className="mt-2 font-mono text-2xl font-bold tracking-[0.25em] text-[#1d1809]">
                                {recoveryCode}
                            </p>
                            <p className="mt-1 text-[11px] text-[#8a6a1f]">
                                Email delivery is not configured, so your code is shown here.
                            </p>
                        </div>
                    )}

                    <AuthField
                        id="reset-code"
                        label="Recovery code"
                        value={code}
                        onChange={(val) => {
                            setCode(val);
                            setErrors((prev) => ({ ...prev, code: "" }));
                        }}
                        placeholder="6-digit code"
                        autoComplete="one-time-code"
                        error={errors.code}
                        disabled={submitting}
                    />

                    <AuthField
                        id="reset-password"
                        label="New password"
                        type="password"
                        value={password}
                        onChange={(val) => {
                            setPassword(val);
                            setErrors((prev) => ({ ...prev, password: "" }));
                        }}
                        placeholder="At least 6 characters"
                        autoComplete="new-password"
                        error={errors.password}
                        disabled={submitting}
                    />

                    <AuthField
                        id="reset-confirm"
                        label="Confirm new password"
                        type="password"
                        value={confirmPassword}
                        onChange={(val) => {
                            setConfirmPassword(val);
                            setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                        }}
                        placeholder="Repeat your password"
                        autoComplete="new-password"
                        error={errors.confirmPassword}
                        disabled={submitting}
                    />

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9a6300] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <LoadingSpinner
                                label="Updating password..."
                                className="gap-2"
                                spinnerClassName="h-4 w-4 text-white"
                            />
                        ) : (
                            <>
                                <KeyRound className="h-4 w-4" />
                                Update password
                            </>
                        )}
                    </button>
                </form>
            )}
        </AuthLayout>
    );
};

export default ForgotPasswordPage;
