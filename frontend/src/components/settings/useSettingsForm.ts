import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import type { AuthUser, ProfilePreferences } from "../../types/finance";
import {
    MAX_NAME_LENGTH,
    NAME_HINT,
    USERNAME_HINT,
    USERNAME_REGEX,
    buildPreferencesDiff,
    getAvatarValidationError,
    getInitials,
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
    const [avatarUrl, setAvatarUrl] = useState<string | null>(
        user.avatarUrl || null
    );
    const [saving, setSaving] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const input = event.target;
        const file = input.files?.[0];
        if (!file) return;

        const validationError = getAvatarValidationError(file);
        if (validationError) {
            input.value = "";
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
        reader.onloadend = () => {
            input.value = "";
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
            password: "",
            avatarUrl,
        });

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
