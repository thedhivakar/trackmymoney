import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import type { AuthUser, ProfilePreferences } from "../../types/finance";
import {
    MAX_NAME_LENGTH,
    NAME_HINT,
    PASSWORD_HINT,
    PASSWORD_MIN_LENGTH,
    USERNAME_HINT,
    USERNAME_REGEX,
    buildPreferencesDiff,
    getAvatarValidationError,
    getInitials,
    getPasswordStrength,
} from "./settingsUtils";

const SAVE_TOAST_ID = "settings-save";

export interface UseSettingsFormOptions {
    user: AuthUser;
    onUpdatePreferences: (prefs: ProfilePreferences) => Promise<void> | void;
}

export function useSettingsForm({
    user,
    onUpdatePreferences,
}: UseSettingsFormOptions) {
    const [name, setName] = useState(user.name || "");
    const [username, setUsername] = useState(user.username || "");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(
        user.avatarUrl || null
    );
    const [saving, setSaving] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const validationError = getAvatarValidationError(file);
        if (validationError) {
            event.target.value = "";
            toast.error("Invalid profile photo", {
                description: validationError,
            });
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setAvatarUrl(reader.result);
                toast.success("Photo ready", {
                    description: "Save changes to apply your new photo.",
                });
            }
        };
        reader.onerror = () => {
            toast.error("Could not read the selected image file.");
        };
        reader.readAsDataURL(file);
    };

    const handleRemovePhoto = () => {
        setAvatarUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        toast.info("Profile photo removed", {
            description: "Save changes to apply.",
        });
    };

    const togglePassword = () => {
        setShowPassword((prev) => !prev);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const cleanName = name.trim();
        if (!cleanName || cleanName.length > MAX_NAME_LENGTH) {
            toast.error("Invalid display name", {
                description: NAME_HINT,
            });
            return;
        }

        const cleanUsername = username.trim().toLowerCase();
        if (!USERNAME_REGEX.test(cleanUsername)) {
            toast.error("Invalid username", {
                description: USERNAME_HINT,
            });
            return;
        }

        const diff = buildPreferencesDiff(user, {
            name: cleanName,
            username: cleanUsername,
            password,
            avatarUrl,
        });

        if (diff.passwordChanged) {
            if (password.length < PASSWORD_MIN_LENGTH) {
                toast.error("Invalid password", {
                    description: PASSWORD_HINT,
                });
                return;
            }
            if (password !== confirmPassword) {
                toast.error("Passwords do not match", {
                    description: "Re-type the new password to confirm it.",
                });
                return;
            }
        }

        if (diff.changedLabels.length === 0) {
            toast.info("No changes to save", {
                description: "Your profile is already up to date.",
            });
            return;
        }

        setSaving(true);
        toast.loading("Saving changes...", { id: SAVE_TOAST_ID });

        try {
            await onUpdatePreferences(diff.payload);
            setName(cleanName);
            setUsername(cleanUsername);
            setPassword("");
            setConfirmPassword("");
            toast.success(`${diff.changedLabels.join(" & ")} saved`, {
                id: SAVE_TOAST_ID,
                description: "Your profile has been updated.",
            });
        } catch (err) {
            toast.error("Failed to save settings", {
                id: SAVE_TOAST_ID,
                description:
                    err instanceof Error ? err.message : "Please try again.",
            });
        } finally {
            setSaving(false);
        }
    };

    return {
        name,
        setName,
        username,
        setUsername,
        password,
        setPassword,
        confirmPassword,
        setConfirmPassword,
        showPassword,
        togglePassword,
        passwordStrength: getPasswordStrength(password),
        avatarUrl,
        saving,
        fileInputRef,
        initials: getInitials(name || username || user.username),
        openFilePicker,
        handleFileChange,
        handleRemovePhoto,
        handleSubmit,
    };
}
