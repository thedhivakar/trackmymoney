import type {
    AuthUser,
    ProfilePreferences,
    UserRole,
} from "../types/finance";

export const API_BASE = import.meta.env.VITE_API_URL ?? "";

export const authApi = {
    async googleConfig(): Promise<{
        enabled: boolean;
        mode: "redirect" | "gis" | "none";
        clientId: string;
    }> {
        const res = await fetch(`${API_BASE}/api/auth/google/config`, {
            credentials: "include",
        });
        if (!res.ok) {
            return { enabled: false, mode: "none", clientId: "" };
        }
        return res.json();
    },

    async me(): Promise<AuthUser | null> {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
            credentials: "include",
        });
        if (res.status === 401) return null;
        if (!res.ok) {
            throw new Error("Failed to fetch user profile.");
        }
        const data = await res.json();
        return data?.user ?? data;
    },

    async login(
        username: string,
        password: string,
        role?: UserRole
    ): Promise<AuthUser> {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username, password, role }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Invalid username or password.");
        }
        return data?.user ?? data;
    },

    async register(
        name: string,
        username: string,
        password: string
    ): Promise<AuthUser> {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ name, username, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Signup failed.");
        }
        return data?.user ?? data;
    },

    async updatePreferences(prefs: ProfilePreferences): Promise<AuthUser> {
        const res = await fetch(`${API_BASE}/api/auth/preferences`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(prefs),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Failed to save settings.");
        }
        return data?.user ?? data;
    },

    async google(credential: string): Promise<AuthUser> {
        const res = await fetch(`${API_BASE}/api/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ credential }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Google sign-in failed.");
        }
        return data?.user ?? data;
    },

    async forgotPassword(identifier: string): Promise<{
        message: string;
        delivery?: "email" | "local";
        recoveryCode?: string;
    }> {
        const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username: identifier }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Could not create a recovery code.");
        }
        return data;
    },

    async resetPassword(
        identifier: string,
        code: string,
        password: string
    ): Promise<AuthUser> {
        const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username: identifier, code, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data?.message || "Could not reset your password.");
        }
        return data?.user ?? data;
    },

    async logout(): Promise<void> {
        await fetch(`${API_BASE}/api/auth/logout`, {
            method: "POST",
            credentials: "include",
        });
    },
};