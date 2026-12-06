import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { AuthUser } from "../types/finance";

export interface SignupPageProps {
    onRegister: (
        name: string,
        username: string,
        password: string
    ) => Promise<AuthUser>;
}

const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;

export const SignupPage: React.FC<SignupPageProps> = ({ onRegister }) => {
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        const cleanName = name.trim();
        const cleanUsername = username.trim().toLowerCase();

        if (!cleanName) {
            setError("Please enter your full name.");
            return;
        }
        if (!USERNAME_REGEX.test(cleanUsername)) {
            setError(
                "Username must be 3–30 characters (letters, numbers, dots, underscores, or hyphens)."
            );
            return;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setSubmitting(true);
        try {
            await onRegister(cleanName, cleanUsername, password);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Signup failed.");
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
                        Create your account
                    </h1>
                    <p className="mt-1 text-xs text-[#70674f]">
                        Sign up to start tracking transactions and receipts in MongoDB.
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                    <div>
                        <label
                            htmlFor="signup-name"
                            className="mb-1.5 block font-semibold text-[#1d1809]"
                        >
                            Full Name
                        </label>
                        <input
                            id="signup-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            autoComplete="name"
                            required
                            disabled={submitting}
                            className="h-10 w-full rounded-xl border border-[#e5dec9] bg-white px-3.5 text-[#1d1809] placeholder-[#b5ad98] focus:border-[#9a6300] focus:outline-none disabled:opacity-60"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="signup-username"
                            className="mb-1.5 block font-semibold text-[#1d1809]"
                        >
                            Username
                        </label>
                        <input
                            id="signup-username"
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
                            htmlFor="signup-password"
                            className="mb-1.5 block font-semibold text-[#1d1809]"
                        >
                            Password
                        </label>
                        <div className="relative flex items-center">
                            <input
                                id="signup-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="At least 6 characters"
                                autoComplete="new-password"
                                required
                                disabled={submitting}
                                className="h-10 w-full rounded-xl border border-[#e5dec9] bg-white pr-14 pl-3.5 text-[#1d1809] placeholder-[#b5ad98] focus:border-[#9a6300] focus:outline-none disabled:opacity-60"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 cursor-pointer text-[11px] font-medium text-[#70674f] hover:text-[#1d1809]"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 h-10 w-full cursor-pointer rounded-full bg-[#9a6300] px-6 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? "Creating account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-5 text-center text-xs text-[#70674f]">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-[#9a6300] hover:underline"
                    >
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default SignupPage;