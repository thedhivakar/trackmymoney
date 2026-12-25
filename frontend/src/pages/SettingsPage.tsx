import React from "react";
import type { AuthUser, ProfilePreferences } from "../types/finance";
import { ProfileSummaryCard } from "../components/settings/ProfileSummaryCard";
import { SettingsForm } from "../components/settings/SettingsForm";
import { PageHeader } from "../components/ui/PageHeader";
import { useSettingsForm } from "../components/settings/useSettingsForm";
import { WhatsAppSettings } from "../components/settings/WhatsAppSettings";

export interface SettingsPageProps {
    user: AuthUser;
    onUpdatePreferences: (prefs: ProfilePreferences) => Promise<void> | void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
    user,
    onUpdatePreferences,
}) => {
    const form = useSettingsForm({ user, onUpdatePreferences });
    const displayName = form.name.trim() || form.username.trim() || user.username;

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <PageHeader
                title="Settings"
                subtitle="Manage your profile photo and account details."
            />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
                <ProfileSummaryCard
                    user={user}
                    displayName={displayName}
                    username={form.username || user.username}
                    avatarUrl={form.avatarUrl}
                    initials={form.initials}
                />

                <div className="space-y-5"><SettingsForm
                    name={form.name}
                    username={form.username}
                    avatarUrl={form.avatarUrl}
                    displayName={displayName}
                    initials={form.initials}
                    saving={form.saving}
                    photoBusy={form.photoBusy}
                    fileInputRef={form.fileInputRef}
                    onNameChange={form.setName}
                    onUsernameChange={form.setUsername}
                    onChoosePhoto={form.openFilePicker}
                    onFileChange={form.handleFileChange}
                    onRemovePhoto={form.handleRemovePhoto}
                    onSubmit={form.handleSubmit}
                /><WhatsAppSettings /></div>
            </div>
        </div>
    );
};

export default SettingsPage;
