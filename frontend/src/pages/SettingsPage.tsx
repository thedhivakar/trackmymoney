import React from "react";
import { SlidersHorizontal } from "lucide-react";
import type { AuthUser, ProfilePreferences, Transaction } from "../types/finance";
import { AccountActions } from "../components/settings/AccountActions";
import { PreferencesSection } from "../components/settings/PreferencesSection";
import { ProfileSummaryCard } from "../components/settings/ProfileSummaryCard";
import { SettingsForm } from "../components/settings/SettingsForm";
import { SettingsHeader } from "../components/settings/SettingsHeader";
import { SettingsSection } from "../components/settings/SettingsSection";
import { SettingsStatCards } from "../components/settings/SettingsStatCards";
import { useDevicePreferences } from "../components/settings/useDevicePreferences";
import { useSettingsForm } from "../components/settings/useSettingsForm";
import { useStoredGoals } from "../components/overview/useStoredGoals";

export interface SettingsPageProps {
    user: AuthUser;
    onUpdatePreferences: (prefs: ProfilePreferences) => Promise<void> | void;
    onLogout: () => Promise<void> | void;
    transactions?: Transaction[];
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
    user,
    onUpdatePreferences,
    onLogout,
    transactions = [],
}) => {
    const form = useSettingsForm({ user, onUpdatePreferences });
    const goals = useStoredGoals();
    const {
        preferences,
        updatePreference,
        resetPreferences,
    } = useDevicePreferences(user.id || user.username);

    const displayName = form.name || form.username || user.username;

    return (
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
            <SettingsHeader />

            <SettingsStatCards
                transactions={transactions}
                goalsCount={goals.length}
            />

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

                    <SettingsSection
                        icon={<SlidersHorizontal className="h-4 w-4" />}
                        title="Preferences"
                        description="Display and notification choices saved on this device"
                        footer={
                            <p className="text-[10.5px] text-[#A8A29E]">
                                Preferences save automatically and only affect
                                this browser.
                            </p>
                        }
                    >
                        <PreferencesSection
                            preferences={preferences}
                            onChange={updatePreference}
                        />
                    </SettingsSection>
                </div>

                <div className="space-y-6 lg:sticky lg:top-6">
                    <ProfileSummaryCard
                        user={user}
                        displayName={displayName}
                        username={form.username || user.username}
                        avatarUrl={form.avatarUrl}
                        initials={form.initials}
                    />
                    <AccountActions
                        onResetPreferences={resetPreferences}
                        onLogout={onLogout}
                    />
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
