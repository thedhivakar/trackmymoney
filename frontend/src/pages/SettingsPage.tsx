import React from "react";
import type { AuthUser, ProfilePreferences } from "../types/finance";
import { ProfileSummaryCard } from "../components/settings/ProfileSummaryCard";
import { SettingsForm } from "../components/settings/SettingsForm";
import { SettingsHeader } from "../components/settings/SettingsHeader";
import { useSettingsForm } from "../components/settings/useSettingsForm";

export interface SettingsPageProps {
    user: AuthUser;
    onUpdatePreferences: (prefs: ProfilePreferences) => Promise<void> | void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
    user,
    onUpdatePreferences,
}) => {
    const form = useSettingsForm({ user, onUpdatePreferences });

    const displayName = form.name || form.username || user.username;

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <SettingsHeader />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <SettingsForm
                        name={form.name}
                        username={form.username}
                        password={form.password}
                        confirmPassword={form.confirmPassword}
                        showPassword={form.showPassword}
                        avatarUrl={form.avatarUrl}
                        displayName={displayName}
                        initials={form.initials}
                        saving={form.saving}
                        passwordStrength={form.passwordStrength}
                        fileInputRef={form.fileInputRef}
                        onNameChange={form.setName}
                        onUsernameChange={form.setUsername}
                        onPasswordChange={form.setPassword}
                        onConfirmPasswordChange={form.setConfirmPassword}
                        onTogglePassword={form.togglePassword}
                        onChoosePhoto={form.openFilePicker}
                        onFileChange={form.handleFileChange}
                        onRemovePhoto={form.handleRemovePhoto}
                        onSubmit={form.handleSubmit}
                    />
                </div>

                <div className="space-y-6 lg:sticky lg:top-6">
                    <ProfileSummaryCard
                        user={user}
                        displayName={displayName}
                        username={form.username || user.username}
                        avatarUrl={form.avatarUrl}
                        initials={form.initials}
                    />
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
