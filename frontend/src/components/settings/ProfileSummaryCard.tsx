import React from "react";
import { AtSign, CalendarDays, Clock3 } from "lucide-react";
import type { AuthUser } from "../../types/finance";
import { formatAccountDate, getAccountAgeLabel } from "./settingsUtils";

export interface ProfileSummaryCardProps {
    user: AuthUser;
    displayName: string;
    username: string;
    avatarUrl: string | null;
    initials: string;
}

const DetailRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: string;
}> = ({ icon, label, value }) => (
    <div className="flex items-center gap-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#F4F0E6] text-[#9A6B0A]">
            {icon}
        </span>
        <div className="min-w-0">
            <p className="text-[10px] text-[#A8A29E]">{label}</p>
            <p className="truncate text-[11.5px] font-medium text-[#1C1917]">
                {value}
            </p>
        </div>
    </div>
);

export const ProfileSummaryCard: React.FC<ProfileSummaryCardProps> = ({
    user,
    displayName,
    username,
    avatarUrl,
    initials,
}) => {
    const joined = getAccountAgeLabel(user.profileDate);
    const memberSince = formatAccountDate(user.profileDate);
    const lastLogin = formatAccountDate(user.lastLoginAt);

    const completeness =
        30 +
        (displayName.trim() ? 30 : 0) +
        (avatarUrl ? 40 : 0);

    return (
        <aside className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-2xs">
            <div className="flex flex-col items-center text-center">
                {avatarUrl ? (
                    <img
                        src={avatarUrl}
                        alt={displayName || username}
                        className="h-20 w-20 rounded-full border-2 border-[#F4E3B2] object-cover"
                    />
                ) : (
                    <div className="grid h-20 w-20 place-items-center rounded-full bg-[#9A6B0A] text-xl font-bold text-white">
                        {initials}
                    </div>
                )}

                <h2 className="mt-3 text-sm font-bold text-[#1C1917]">
                    {displayName || username}
                </h2>
                <p className="text-[11.5px] text-[#78716C]">@{username}</p>
                {joined && (
                    <span className="mt-2 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-0.5 text-[10px] font-semibold text-[#9A6B0A]">
                        {joined}
                    </span>
                )}
            </div>

            <div className="mt-5 rounded-xl border border-[#EFECE4] bg-[#FCFBF7] p-3">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-medium text-[#78716C]">
                        Profile completeness
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#9A6B0A]">
                        {completeness}%
                    </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                    <div
                        className="h-full rounded-full bg-[#9A6B0A] transition-all"
                        style={{ width: `${completeness}%` }}
                    />
                </div>
                <p className="mt-1.5 text-[10px] text-[#A8A29E]">
                    Add a photo and display name to reach 100%.
                </p>
            </div>

            <div className="mt-4 space-y-3">
                <DetailRow
                    icon={<AtSign className="h-3.5 w-3.5" />}
                    label="Username"
                    value={`@${username}`}
                />
                <DetailRow
                    icon={<CalendarDays className="h-3.5 w-3.5" />}
                    label="Member since"
                    value={memberSince ?? "Not available"}
                />
                <DetailRow
                    icon={<Clock3 className="h-3.5 w-3.5" />}
                    label="Last login"
                    value={lastLogin ?? "This session"}
                />
            </div>
        </aside>
    );
};

export default ProfileSummaryCard;
