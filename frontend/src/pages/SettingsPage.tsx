import React, { useEffect, useRef, useState } from "react";
import type { AuthUser, ProfilePreferences } from "../types/finance";

export interface SettingsPageProps {
    user: AuthUser;
    onUpdatePreferences: (prefs: ProfilePreferences) => Promise<void> | void;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;
const MESSAGE_TIMEOUT_MS = 3500;

export const SettingsPage: React.FC<SettingsPageProps> = ({
    user,
    onUpdatePreferences,
}) => {
    const [username, setUsername] = useState(user.username || "");
    const [password, setPassword] = useState(user.password || "");
    const [showPassword, setShowPassword] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(
        user.avatarUrl || null
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedMessage, setSavedMessage] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const messageTimerRef = useRef<number | null>(null);

    const showTemporaryMessage = (msg: string) => {
        if (messageTimerRef.current) {
            window.clearTimeout(messageTimerRef.current);
        }
        setSavedMessage(msg);
        messageTimerRef.current = window.setTimeout(() => {
            setSavedMessage(null);
            messageTimerRef.current = null;
        }, MESSAGE_TIMEOUT_MS);
    };

    useEffect(() => {
        setUsername(user.username || "");
        setAvatarUrl(user.avatarUrl || null);
        if (user.password !== undefined) {
            setPassword(user.password);
        }
    }, [user.username, user.avatarUrl, user.password]);

    useEffect(() => {
        return () => {
            if (messageTimerRef.current) {
                window.clearTimeout(messageTimerRef.current);
            }
        };
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setError(null);
        setSavedMessage(null);
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image file (PNG, JPG, or WEBP).");
            return;
        }

        if (file.size > MAX_FILE_BYTES) {
            setError("Image size must be 2 MB or smaller.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setAvatarUrl(reader.result);
            }
        };
        reader.onerror = () => {
            setError("Could not read the selected image file.");
        };
        reader.readAsDataURL(file);
    };

    const handleRemovePhoto = () => {
        setError(null);
        setSavedMessage(null);
        setAvatarUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSavedMessage(null);

        const cleanUsername = username.trim().toLowerCase();
        if (!USERNAME_REGEX.test(cleanUsername)) {
            setError(
                "Username must be 3–30 characters (letters, numbers, dots, underscores, or hyphens)."
            );
            return;
        }

        const currentUsername = (user.username || "").trim().toLowerCase();
        const currentAvatar = user.avatarUrl || null;
        const currentPassword = user.password || "";

        const usernameChanged = cleanUsername !== currentUsername;
        const avatarChanged = avatarUrl !== currentAvatar;
        const passwordChanged = password !== currentPassword;

        if (passwordChanged && password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        const payload: ProfilePreferences = {};
        const changedLabels: string[] = [];

        if (usernameChanged) {
            payload.username = cleanUsername;
            changedLabels.push("Username");
        }
        if (avatarChanged) {
            payload.avatarUrl = avatarUrl;
            changedLabels.push("Profile Photo");
        }
        if (passwordChanged) {
            payload.password = password;
            changedLabels.push("Password");
        }

        if (changedLabels.length === 0) {
            showTemporaryMessage("No changes to save");
            return;
        }

        setSaving(true);
        try {
            await onUpdatePreferences(payload);
            setUsername(cleanUsername);
            setPassword("");
            showTemporaryMessage(`${changedLabels.join(" & ")} Successfully saved`);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to save settings."
            );
        } finally {
            setSaving(false);
        }
    };

    const initials = (username.trim() || user.username || "U")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
            <div className="mb-6">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#1d1809]">
                    Settings
                </h1>
                <p className="mt-1 text-xs text-[#70674f]">
                    Update your profile photo, username, or password.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-[#ece3c6] bg-[#FCFBF7] p-6 shadow-2xs"
            >
                {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600">
                        {error}
                    </div>
                )}

                {savedMessage && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
                        {savedMessage}
                    </div>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={username || user.username}
                                className="h-16 w-16 rounded-full border border-[#e5dec9] object-cover"
                            />
                        ) : (
                            <div className="grid h-16 w-16 place-items-center rounded-full bg-[#9a6300] text-base font-bold text-white">
                                {initials}
                            </div>
                        )}

                        <div>
                            <p className="text-xs font-semibold text-[#1d1809]">
                                Profile Photo
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#70674f]">
                                PNG, JPG, or WEBP up to 2 MB
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={saving}
                            className="cursor-pointer rounded-full border border-[#e5dec9] bg-white px-3.5 py-2 text-xs font-semibold text-[#1d1809] transition hover:bg-[#fffaf0] disabled:opacity-60"
                        >
                            Upload photo
                        </button>
                        {avatarUrl && (
                            <button
                                type="button"
                                onClick={handleRemovePhoto}
                                disabled={saving}
                                className="cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-[#70674f] transition hover:text-rose-600 disabled:opacity-60"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>

                <hr className="border-[#efe8d5]" />

                <div>
                    <label
                        htmlFor="settings-username"
                        className="mb-1.5 block text-xs font-semibold text-[#1d1809]"
                    >
                        Username
                    </label>
                    <input
                        id="settings-username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="your_username"
                        autoComplete="username"
                        disabled={saving}
                        className="h-10 w-full rounded-xl border border-[#e5dec9] bg-white px-3.5 text-xs text-[#1d1809] placeholder-[#b5ad98] focus:border-[#9a6300] focus:outline-none disabled:opacity-60"
                    />
                </div>

                <div>
                    <label
                        htmlFor="settings-password"
                        className="mb-1.5 block text-xs font-semibold text-[#1d1809]"
                    >
                        Password
                    </label>
                    <div className="relative flex items-center">
                        <input
                            id="settings-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter new password"
                            autoComplete="new-password"
                            disabled={saving}
                            className="h-10 w-full rounded-xl border border-[#e5dec9] bg-white pr-14 pl-3.5 text-xs text-[#1d1809] placeholder-[#b5ad98] focus:border-[#9a6300] focus:outline-none disabled:opacity-60"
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

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={saving}
                        className="h-10 cursor-pointer rounded-full bg-[#9a6300] px-6 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(154,99,0,0.22)] transition hover:bg-[#7c4f00] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SettingsPage;