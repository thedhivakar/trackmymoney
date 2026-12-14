import type { AdminUserSummary } from "../../types/admin";
import type { UserRole } from "../../types/finance";

const INR = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const formatAdminINR = (value: number): string => {
    const sign = value < 0 ? "-" : "";
    return `${sign}₹${INR.format(Math.abs(Math.round(value)))}`;
};

export const formatCompactINR = (value: number): string => {
    const sign = value < 0 ? "-" : "";
    const absolute = Math.abs(value);

    if (absolute >= 1_00_00_000) {
        return `${sign}₹${(absolute / 1_00_00_000).toFixed(2)}Cr`;
    }
    if (absolute >= 1_00_000) {
        return `${sign}₹${(absolute / 1_00_000).toFixed(2)}L`;
    }
    if (absolute >= 1_000) {
        return `${sign}₹${(absolute / 1_000).toFixed(1)}K`;
    }
    return `${sign}₹${INR.format(Math.round(absolute))}`;
};

export const formatCompactNumber = (value: number): string => {
    if (value >= 1_00_000) return `${(value / 1_00_000).toFixed(1)}L`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
    return String(Math.round(value));
};

export const formatAdminDate = (value?: string | Date | null): string => {
    if (!value) return "—";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
};

export const formatAdminTime = (value?: string | Date | null): string => {
    if (!value) return "—";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
};

export const formatRelativeTime = (
    value?: string | Date | null
): string => {
    if (!value) return "Never";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "Never";

    const diffMs = Date.now() - date.getTime();
    if (diffMs < 0) return "Just now";

    const minutes = Math.floor(diffMs / 60_000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days === 1) return "Yesterday";
    if (days < 30) return `${days}d ago`;

    return formatAdminDate(date);
};

export const getInitials = (
    name?: string | null,
    username?: string | null
): string => {
    const cleanName = (name || "").trim();
    if (cleanName) {
        const parts = cleanName.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return cleanName.slice(0, 2).toUpperCase();
    }

    const cleanUsername = (username || "").replace(/^@/, "").trim();
    return cleanUsername ? cleanUsername.slice(0, 2).toUpperCase() : "U";
};

export type ActivityBucket = "active" | "week" | "stale" | "never";

export const getActivityBucket = (
    lastLoginAt?: string | null
): ActivityBucket => {
    if (!lastLoginAt) return "never";
    const date = new Date(lastLoginAt);
    if (Number.isNaN(date.getTime())) return "never";

    const days = (Date.now() - date.getTime()) / 86_400_000;
    if (days <= 1) return "active";
    if (days <= 7) return "week";
    return "stale";
};

export interface UserStatusMeta {
    label: string;
    dotClass: string;
    textClass: string;
}

export const getUserStatus = (
    lastLoginAt?: string | null
): UserStatusMeta => {
    const bucket = getActivityBucket(lastLoginAt);

    if (bucket === "active") {
        return {
            label: "Active today",
            dotClass: "bg-[#0B4F3A]",
            textClass: "text-[#0B4F3A]",
        };
    }
    if (bucket === "week") {
        return {
            label: "Active this week",
            dotClass: "bg-[#C08A0B]",
            textClass: "text-[#9A6B0A]",
        };
    }
    if (bucket === "stale") {
        return {
            label: "Inactive",
            dotClass: "bg-[#A8A29E]",
            textClass: "text-[#78716C]",
        };
    }
    return {
        label: "Never signed in",
        dotClass: "bg-[#C8C2B6]",
        textClass: "text-[#A8A29E]",
    };
};

export const roleMeta: Record<
    UserRole,
    { label: string; badge: string; iconBox: string }
> = {
    admin: {
        label: "Administrator",
        badge: "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]",
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
    },
    user: {
        label: "Member",
        badge: "border-[#EAE5DA] bg-[#FAF8F3] text-[#78716C]",
        iconBox: "bg-[#F5F2EB] text-[#78716C]",
    },
};

export const sortUsersByJoined = (
    users: AdminUserSummary[]
): AdminUserSummary[] =>
    [...users].sort((a, b) => {
        const aTime = a.joinedAt ? new Date(a.joinedAt).getTime() : 0;
        const bTime = b.joinedAt ? new Date(b.joinedAt).getTime() : 0;
        return bTime - aTime;
    });
