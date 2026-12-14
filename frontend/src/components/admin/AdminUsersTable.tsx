import React, { useMemo, useState } from "react";
import {
    ArrowDownWideNarrow,
    MessageCircle,
    Search,
    ShieldCheck,
    UserRound,
    Users,
    X,
} from "lucide-react";
import type { AdminUserSummary } from "../../types/admin";
import type { UserRole } from "../../types/finance";
import {
    type ActivityBucket,
    formatAdminDate,
    formatAdminINR,
    formatCompactINR,
    formatCompactNumber,
    formatRelativeTime,
    getActivityBucket,
    getInitials,
    getUserStatus,
    roleMeta,
} from "./adminUtils";

export interface AdminUsersTableProps {
    users: AdminUserSummary[];
}

type RoleFilter = "all" | UserRole;
type ActivityFilter = "all" | "active7d" | "inactive" | "never";
type SortKey = "newest" | "active" | "transactions" | "volume" | "name";

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
    { value: "newest", label: "Newest first" },
    { value: "active", label: "Recently active" },
    { value: "transactions", label: "Most transactions" },
    { value: "volume", label: "Highest value" },
    { value: "name", label: "Name A–Z" },
];

const ACTIVITY_OPTIONS: Array<{ value: ActivityFilter; label: string }> = [
    { value: "all", label: "Any activity" },
    { value: "active7d", label: "Active in 7 days" },
    { value: "inactive", label: "Inactive" },
    { value: "never", label: "Never signed in" },
];

const matchesActivity = (
    bucket: ActivityBucket,
    filter: ActivityFilter
): boolean => {
    if (filter === "all") return true;
    if (filter === "active7d") return bucket === "active" || bucket === "week";
    if (filter === "inactive") return bucket === "stale";
    return bucket === "never";
};

const compareUsers = (a: AdminUserSummary, b: AdminUserSummary, sort: SortKey) => {
    if (sort === "transactions") {
        return b.transactionCount - a.transactionCount;
    }
    if (sort === "volume") {
        return b.trackedVolume - a.trackedVolume;
    }
    if (sort === "name") {
        return (a.name || a.username).localeCompare(b.name || b.username);
    }
    if (sort === "active") {
        const aTime = a.lastLoginAt ? new Date(a.lastLoginAt).getTime() : 0;
        const bTime = b.lastLoginAt ? new Date(b.lastLoginAt).getTime() : 0;
        return bTime - aTime;
    }

    const aJoined = a.joinedAt ? new Date(a.joinedAt).getTime() : 0;
    const bJoined = b.joinedAt ? new Date(b.joinedAt).getTime() : 0;
    return bJoined - aJoined;
};

const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
    const meta = roleMeta[role];

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${meta.badge}`}
        >
            {role === "admin" ? (
                <ShieldCheck className="h-2.5 w-2.5" />
            ) : (
                <UserRound className="h-2.5 w-2.5" />
            )}
            {meta.label}
        </span>
    );
};

const Avatar: React.FC<{ user: AdminUserSummary }> = ({ user }) => {
    if (user.avatarUrl) {
        return (
            <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-8 w-8 shrink-0 rounded-xl border border-[#EAE5DA] object-cover"
            />
        );
    }

    return (
        <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[10px] font-bold ${
                roleMeta[user.role].iconBox
            }`}
        >
            {getInitials(user.name, user.username)}
        </span>
    );
};

const ActivityCell: React.FC<{ value: string | null }> = ({ value }) => {
    const status = getUserStatus(value);

    return (
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium">
            <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
            <span className={status.textClass}>
                {formatRelativeTime(value)}
            </span>
        </span>
    );
};

export const AdminUsersTable: React.FC<AdminUsersTableProps> = ({ users }) => {
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
    const [activityFilter, setActivityFilter] =
        useState<ActivityFilter>("all");
    const [sort, setSort] = useState<SortKey>("newest");

    const roleCounts = useMemo(
        () => ({
            all: users.length,
            admin: users.filter((user) => user.role === "admin").length,
            user: users.filter((user) => user.role === "user").length,
        }),
        [users]
    );

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return users
            .filter((user) => {
                if (roleFilter !== "all" && user.role !== roleFilter) {
                    return false;
                }
                if (
                    !matchesActivity(
                        getActivityBucket(user.lastLoginAt),
                        activityFilter
                    )
                ) {
                    return false;
                }
                if (!query) return true;

                return (
                    user.name.toLowerCase().includes(query) ||
                    user.username.toLowerCase().includes(query)
                );
            })
            .sort((a, b) => compareUsers(a, b, sort));
    }, [users, roleFilter, activityFilter, search, sort]);

    const hasFilters =
        Boolean(search.trim()) ||
        roleFilter !== "all" ||
        activityFilter !== "all" ||
        sort !== "newest";

    const clearFilters = () => {
        setSearch("");
        setRoleFilter("all");
        setActivityFilter("all");
        setSort("newest");
    };

    return (
        <section className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
            <div className="border-b border-[#F1EDE4] px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#F5F2EB] text-[#57534E]">
                                <Users className="h-3.5 w-3.5" />
                            </span>
                            All users
                            <span className="rounded-full bg-[#FDF3D7] px-2 py-0.5 text-[9.5px] font-bold tabular-nums text-[#9A6B0A]">
                                {users.length}
                            </span>
                        </h2>
                        <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                            Search accounts and inspect how each person uses
                            Track My Money.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name or username"
                            aria-label="Search users"
                            className="h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-8 pl-8 text-[11px] text-[#1C1917] outline-none transition placeholder:text-[#A8A29E] focus:border-[#9A6B0A] focus:ring-2 focus:ring-[#F4E3B2]/60"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                                className="absolute top-1/2 right-2 grid h-5 w-5 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-[#A8A29E] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <div
                        role="tablist"
                        aria-label="Filter users by role"
                        className="inline-flex items-center gap-1 rounded-xl border border-[#EAE5DA] bg-[#FAF8F3] p-1"
                    >
                        {(
                            [
                                { id: "all", label: "All" },
                                { id: "admin", label: "Admins" },
                                { id: "user", label: "Members" },
                            ] as Array<{ id: RoleFilter; label: string }>
                        ).map((option) => {
                            const active = roleFilter === option.id;
                            const count =
                                option.id === "all"
                                    ? roleCounts.all
                                    : roleCounts[option.id];

                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setRoleFilter(option.id)}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition ${
                                        active
                                            ? "bg-white text-[#1C1917] shadow-2xs"
                                            : "text-[#78716C] hover:text-[#1C1917]"
                                    }`}
                                >
                                    {option.label}
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[8.5px] font-bold tabular-nums ${
                                            active
                                                ? "bg-[#FDF3D7] text-[#9A6B0A]"
                                                : "bg-[#F1EDE4] text-[#A8A29E]"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <label className="relative">
                        <span className="sr-only">Filter by activity</span>
                        <select
                            value={activityFilter}
                            onChange={(event) =>
                                setActivityFilter(
                                    event.target.value as ActivityFilter
                                )
                            }
                            className="h-8 cursor-pointer appearance-none rounded-lg border border-[#EAE5DA] bg-white pr-7 pl-2.5 text-[10px] font-medium text-[#57534E] outline-none transition hover:border-[#D9D2C4] focus:border-[#9A6B0A]"
                        >
                            {ACTIVITY_OPTIONS.map((option) => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ArrowDownWideNarrow className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-[#A8A29E]" />
                    </label>

                    <label className="relative">
                        <span className="sr-only">Sort users</span>
                        <select
                            value={sort}
                            onChange={(event) =>
                                setSort(event.target.value as SortKey)
                            }
                            className="h-8 cursor-pointer appearance-none rounded-lg border border-[#EAE5DA] bg-white pr-7 pl-2.5 text-[10px] font-medium text-[#57534E] outline-none transition hover:border-[#D9D2C4] focus:border-[#9A6B0A]"
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <ArrowDownWideNarrow className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-[#A8A29E]" />
                    </label>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-[10px] font-semibold text-[#9A6B0A] transition hover:bg-[#FDF3D7]"
                        >
                            <X className="h-3 w-3" />
                            Reset
                        </button>
                    )}

                    <span className="ml-auto text-[10px] text-[#A8A29E]">
                        Showing{" "}
                        <span className="font-semibold text-[#78716C]">
                            {filteredUsers.length}
                        </span>{" "}
                        of {users.length}
                    </span>
                </div>
            </div>

            {filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                        <Users className="h-5 w-5" />
                    </span>
                    <p className="text-xs font-semibold text-[#1C1917]">
                        No users match these filters
                    </p>
                    <p className="max-w-xs text-[10.5px] leading-relaxed text-[#A8A29E]">
                        Try a different search term, or reset the filters to see
                        every account.
                    </p>
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 text-[10.5px] font-semibold text-[#57534E] transition hover:bg-[#F5F2EB]"
                    >
                        Reset filters
                    </button>
                </div>
            ) : (
                <>
                    <div className="hidden overflow-x-auto lg:block">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[#F1EDE4] bg-[#FCFBF7] text-[9px] font-semibold uppercase tracking-[0.08em] text-[#A8A29E]">
                                    <th className="px-4 py-2.5">Account</th>
                                    <th className="px-3 py-2.5">Role</th>
                                    <th className="px-3 py-2.5">Transactions</th>
                                    <th className="px-3 py-2.5">Tracked value</th>
                                    <th className="px-3 py-2.5">Last active</th>
                                    <th className="px-4 py-2.5">Joined</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F5F2EB]">
                                {filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="group transition hover:bg-[#FCFBF7]"
                                    >
                                        <td className="px-4 py-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <Avatar user={user} />
                                                <div className="min-w-0">
                                                    <p className="flex items-center gap-1.5 truncate text-[11.5px] font-semibold text-[#1C1917]">
                                                        {user.name}
                                                        {user.whatsappLinked && (
                                                            <MessageCircle
                                                                className="h-3 w-3 text-[#0B4F3A]"
                                                                aria-label="WhatsApp linked"
                                                            />
                                                        )}
                                                    </p>
                                                    <p className="truncate text-[10px] text-[#A8A29E]">
                                                        @{user.username}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <RoleBadge role={user.role} />
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span className="text-[11px] font-semibold tabular-nums text-[#1C1917]">
                                                {user.transactionCount === 0
                                                    ? "—"
                                                    : formatCompactNumber(
                                                          user.transactionCount
                                                      )}
                                            </span>
                                            {user.transactionCount === 0 && (
                                                <span className="ml-1.5 text-[9px] text-[#A8A29E]">
                                                    no data
                                                </span>
                                            )}
                                        </td>
                                        <td
                                            className="px-3 py-2.5 text-[11px] font-semibold tabular-nums text-[#1C1917]"
                                            title={formatAdminINR(
                                                user.trackedVolume
                                            )}
                                        >
                                            {user.trackedVolume === 0
                                                ? "—"
                                                : formatCompactINR(
                                                      user.trackedVolume
                                                  )}
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <ActivityCell
                                                value={user.lastLoginAt}
                                            />
                                        </td>
                                        <td className="px-4 py-2.5 text-[10.5px] text-[#78716C]">
                                            {formatAdminDate(user.joinedAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <ul className="divide-y divide-[#F1EDE4] lg:hidden">
                        {filteredUsers.map((user) => (
                            <li key={user.id} className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <Avatar user={user} />
                                        <div className="min-w-0">
                                            <p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-[#1C1917]">
                                                {user.name}
                                                {user.whatsappLinked && (
                                                    <MessageCircle className="h-3 w-3 text-[#0B4F3A]" />
                                                )}
                                            </p>
                                            <p className="truncate text-[10px] text-[#A8A29E]">
                                                @{user.username}
                                            </p>
                                        </div>
                                    </div>
                                    <RoleBadge role={user.role} />
                                </div>

                                <div className="mt-3 grid grid-cols-3 divide-x divide-[#EFECE4] rounded-xl border border-[#EFECE4] bg-[#FCFBF7] text-center">
                                    <div className="px-1 py-2">
                                        <span className="block text-[8.5px] uppercase tracking-wide text-[#A8A29E]">
                                            Transactions
                                        </span>
                                        <span className="mt-0.5 block text-[11px] font-semibold tabular-nums text-[#1C1917]">
                                            {user.transactionCount}
                                        </span>
                                    </div>
                                    <div className="px-1 py-2">
                                        <span className="block text-[8.5px] uppercase tracking-wide text-[#A8A29E]">
                                            Tracked
                                        </span>
                                        <span
                                            className="mt-0.5 block truncate text-[11px] font-semibold tabular-nums text-[#1C1917]"
                                            title={formatAdminINR(
                                                user.trackedVolume
                                            )}
                                        >
                                            {user.trackedVolume === 0
                                                ? "—"
                                                : formatCompactINR(
                                                      user.trackedVolume
                                                  )}
                                        </span>
                                    </div>
                                    <div className="px-1 py-2">
                                        <span className="block text-[8.5px] uppercase tracking-wide text-[#A8A29E]">
                                            Joined
                                        </span>
                                        <span className="mt-0.5 block truncate text-[10px] font-medium text-[#78716C]">
                                            {formatAdminDate(user.joinedAt)}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[#A8A29E]">
                                    <ActivityCell value={user.lastLoginAt} />
                                    <span>
                                        Last login{" "}
                                        {formatAdminDate(user.lastLoginAt)}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
};

export default AdminUsersTable;
