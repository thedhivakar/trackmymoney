import React from "react";
import { MAX_NAME_LENGTH } from "./settingsUtils";

export interface ProfileFieldsProps {
    name: string;
    username: string;
    saving: boolean;
    onNameChange: (value: string) => void;
    onUsernameChange: (value: string) => void;
}

const INPUT_CLASSES =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3.5 text-xs text-[#1C1917] placeholder-[#B5AD98] focus:border-[#9A6B0A] focus:outline-none disabled:opacity-60";

export const ProfileFields: React.FC<ProfileFieldsProps> = ({
    name,
    username,
    saving,
    onNameChange,
    onUsernameChange,
}) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                    htmlFor="settings-name"
                    className="block text-xs font-semibold text-[#1C1917]"
                >
                    Display name
                </label>
                <span className="text-[10.5px] tabular-nums text-[#A8A29E]">
                    {name.length}/{MAX_NAME_LENGTH}
                </span>
            </div>
            <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                disabled={saving}
                className={INPUT_CLASSES}
            />
        </div>

        <div>
            <label
                htmlFor="settings-username"
                className="mb-1.5 block text-xs font-semibold text-[#1C1917]"
            >
                Username
            </label>
            <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-3.5 text-xs text-[#A8A29E]">
                    @
                </span>
                <input
                    id="settings-username"
                    type="text"
                    value={username}
                    onChange={(e) => onUsernameChange(e.target.value)}
                    placeholder="your_username"
                    autoComplete="username"
                    disabled={saving}
                    className={`${INPUT_CLASSES} pl-7`}
                />
            </div>
            <p className="mt-1 text-[10.5px] text-[#A8A29E]">
                3–30 characters · letters, numbers, dots, underscores, hyphens
            </p>
        </div>
    </div>
);

export default ProfileFields;
