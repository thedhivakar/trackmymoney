import type { AuthUser, ProfilePreferences } from "../../types/finance";

export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_NAME_LENGTH = 50;
export const PASSWORD_MIN_LENGTH = 6;
export const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;

export const USERNAME_HINT =
    "Username must be 3–30 characters (letters, numbers, dots, underscores, or hyphens).";
export const PASSWORD_HINT = `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
export const NAME_HINT = `Display name must be 1–${MAX_NAME_LENGTH} characters.`;

export const getInitials = (name: string): string =>
    (name.trim() || "U").slice(0, 2).toUpperCase();

export const getAvatarValidationError = (file: File): string | null => {
    if (!file.type.startsWith("image/")) {
        return "Please select a valid image file (PNG, JPG, or WEBP).";
    }
    if (file.size > MAX_FILE_BYTES) {
        return "Image size must be 2 MB or smaller.";
    }
    return null;
};

export interface SettingsFormValues {
    name: string;
    username: string;
    password: string;
    avatarUrl: string | null;
}

export interface PreferencesDiff {
    payload: ProfilePreferences;
    changedLabels: string[];
    passwordChanged: boolean;
}

export const buildPreferencesDiff = (
    user: AuthUser,
    values: SettingsFormValues
): PreferencesDiff => {
    const currentName = (user.name || "").trim();
    const currentUsername = (user.username || "").trim().toLowerCase();
    const currentAvatar = user.avatarUrl || null;
    const currentPassword = user.password || "";

    const passwordChanged = values.password !== currentPassword;

    const payload: ProfilePreferences = {};
    const changedLabels: string[] = [];

    if (values.name !== currentName) {
        payload.name = values.name;
        changedLabels.push("Display Name");
    }
    if (values.username !== currentUsername) {
        payload.username = values.username;
        changedLabels.push("Username");
    }
    if (values.avatarUrl !== currentAvatar) {
        payload.avatarUrl = values.avatarUrl;
        changedLabels.push("Profile Photo");
    }
    if (passwordChanged) {
        payload.password = values.password;
        changedLabels.push("Password");
    }

    return { payload, changedLabels, passwordChanged };
};

export interface PasswordStrength {
    score: 0 | 1 | 2 | 3 | 4;
    label: string;
    barClass: string;
    textClass: string;
}

export const getPasswordStrength = (password: string): PasswordStrength => {
    if (!password) {
        return {
            score: 0,
            label: "No password",
            barClass: "bg-[#EFECE4]",
            textClass: "text-[#A8A29E]",
        };
    }

    let score = 0;
    if (password.length >= PASSWORD_MIN_LENGTH) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

    const clamped = Math.min(4, Math.max(1, score)) as 1 | 2 | 3 | 4;

    const map: Record<1 | 2 | 3 | 4, Omit<PasswordStrength, "score">> = {
        1: {
            label: "Weak",
            barClass: "bg-[#A3201A]",
            textClass: "text-[#A3201A]",
        },
        2: {
            label: "Fair",
            barClass: "bg-[#C08A1E]",
            textClass: "text-[#9A6B0A]",
        },
        3: {
            label: "Good",
            barClass: "bg-[#2E6B51]",
            textClass: "text-[#0B4F3A]",
        },
        4: {
            label: "Strong",
            barClass: "bg-[#0B4F3A]",
            textClass: "text-[#0B4F3A]",
        },
    };

    return { score: clamped, ...map[clamped] };
};

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

export const CURRENCY_OPTIONS: {
    value: CurrencyCode;
    label: string;
    symbol: string;
}[] = [
    { value: "INR", label: "Indian Rupee", symbol: "₹" },
    { value: "USD", label: "US Dollar", symbol: "$" },
    { value: "EUR", label: "Euro", symbol: "€" },
    { value: "GBP", label: "British Pound", symbol: "£" },
];

export interface DevicePreferences {
    currency: CurrencyCode;
    compactTables: boolean;
    budgetAlerts: boolean;
    goalMilestones: boolean;
}

export const DEFAULT_DEVICE_PREFERENCES: DevicePreferences = {
    currency: "INR",
    compactTables: false,
    budgetAlerts: true,
    goalMilestones: true,
};

export const getDevicePreferencesKey = (identifier: string): string =>
    `tmm_settings_prefs_v1_${identifier.trim().toLowerCase() || "guest"}`;

export const loadDevicePreferences = (
    storageKey: string
): DevicePreferences => {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return DEFAULT_DEVICE_PREFERENCES;

        const parsed = JSON.parse(raw) as Partial<DevicePreferences>;
        return {
            ...DEFAULT_DEVICE_PREFERENCES,
            ...parsed,
            currency: CURRENCY_OPTIONS.some(
                (option) => option.value === parsed.currency
            )
                ? (parsed.currency as CurrencyCode)
                : DEFAULT_DEVICE_PREFERENCES.currency,
        };
    } catch {
        return DEFAULT_DEVICE_PREFERENCES;
    }
};

/**
 * Persists device preferences and returns a human-readable error, if any.
 */
export const persistDevicePreferences = (
    storageKey: string,
    preferences: DevicePreferences
): string | null => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(preferences));
        return null;
    } catch {
        return "Your browser storage is full or unavailable.";
    }
};

export const formatAccountDate = (
    value?: string | Date | null
): string | null => {
    if (!value) return null;

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
};

export const getAccountAgeLabel = (
    profileDate?: string | null
): string | null => {
    const created = formatAccountDate(profileDate);
    if (!created) return null;

    const start = new Date(profileDate as string);
    if (Number.isNaN(start.getTime())) return created;

    const days = Math.max(
        0,
        Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))
    );

    if (days < 1) return "Joined today";
    if (days < 30) return `Joined ${days} day${days === 1 ? "" : "s"} ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `Joined ${months} month${months === 1 ? "" : "s"} ago`;

    const years = Math.floor(months / 12);
    return `Joined ${years} year${years === 1 ? "" : "s"} ago`;
};
