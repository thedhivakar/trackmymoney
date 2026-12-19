import React from "react";
import type { ChangeEvent, RefObject } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";

export interface ProfilePhotoSectionProps {
    avatarUrl: string | null;
    displayName: string;
    initials: string;
    saving: boolean;
    fileInputRef: RefObject<HTMLInputElement | null>;
    onChoosePhoto: () => void;
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onRemovePhoto: () => void;
}

export const ProfilePhotoSection: React.FC<ProfilePhotoSectionProps> = ({
    avatarUrl,
    displayName,
    initials,
    saving,
    fileInputRef,
    onChoosePhoto,
    onFileChange,
    onRemovePhoto,
}) => (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
            {avatarUrl ? (
                <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-16 w-16 rounded-full border border-[#e5dec9] object-cover"
                />
            ) : (
                <div className="grid h-16 w-16 place-items-center rounded-full border border-[#D6D0C4] bg-[#ECEAE5] text-base font-semibold text-[#57534E]">
                    {initials}
                </div>
            )}

            <div>
                <p className="text-xs font-semibold text-[#1d1809]">Profile photo</p>
                <p className="mt-0.5 text-[11px] text-[#70674f]">
                    PNG, JPG, or WEBP up to 2 MB. Uploads save immediately.
                </p>
            </div>
        </div>

        <div className="flex items-center gap-2">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/*"
                onChange={onFileChange}
                className="hidden"
            />
            <button
                type="button"
                onClick={onChoosePhoto}
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e5dec9] bg-white px-3.5 py-2 text-xs font-semibold text-[#1d1809] transition hover:bg-[#fffaf0] disabled:opacity-60"
            >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                <span>{saving ? "Saving..." : avatarUrl ? "Change photo" : "Upload photo"}</span>
            </button>
            {avatarUrl && (
                <button
                    type="button"
                    onClick={onRemovePhoto}
                    disabled={saving}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#70674f] transition hover:bg-[#FBEAE8] hover:text-[#A3201A] disabled:opacity-60"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                </button>
            )}
        </div>
    </div>
);

export default ProfilePhotoSection;
