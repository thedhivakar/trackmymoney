import React from "react";
import type { AuthUser, ProfilePreferences } from "../types/finance";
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

            <div className="mx-auto max-w-3xl">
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
        </div>
    );
};

export default SettingsPage;
