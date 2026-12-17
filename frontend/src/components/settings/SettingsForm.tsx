import React from "react";
import type { ChangeEvent, FormEvent, RefObject } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Save, UserRound } from "lucide-react";
import { ProfileFields } from "./ProfileFields";
import { ProfilePhotoSection } from "./ProfilePhotoSection";
import { SettingsSection } from "./SettingsSection";
import type { PasswordStrength } from "./settingsUtils";

export interface SettingsFormProps {
  name: string;
  username: string;
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  avatarUrl: string | null;
  displayName: string;
  initials: string;
  saving: boolean;
  passwordStrength: PasswordStrength;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onNameChange: (value: string) => void;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onTogglePassword: () => void;
  onChoosePhoto: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export const SettingsForm: React.FC<SettingsFormProps> = ({
  name,
  username,
  password,
  confirmPassword,
  showPassword,
  avatarUrl,
  displayName,
  initials,
  saving,
  passwordStrength,
  fileInputRef,
  onNameChange,
  onUsernameChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onTogglePassword,
  onChoosePhoto,
  onFileChange,
  onRemovePhoto,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="space-y-5">
    <SettingsSection
      icon={<UserRound className="h-4 w-4" />}
      title="Profile"
      description="This is how you appear across the app"
    >
      <div className="space-y-5">
        <ProfilePhotoSection
          avatarUrl={avatarUrl}
          displayName={displayName}
          initials={initials}
          saving={saving}
          fileInputRef={fileInputRef}
          onChoosePhoto={onChoosePhoto}
          onFileChange={onFileChange}
          onRemovePhoto={onRemovePhoto}
        />

        <hr className="border-[#EFECE4]" />

        <ProfileFields
          name={name}
          username={username}
          saving={saving}
          onNameChange={onNameChange}
          onUsernameChange={onUsernameChange}
        />
      </div>
    </SettingsSection>

    <SettingsSection
      icon={<KeyRound className="h-4 w-4" />}
      title="Password"
      description="Leave blank to keep your current password"
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#44403C]">
            New password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              disabled={saving}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Enter new password"
              className="w-full rounded-xl border border-[#E6E0D4] px-3.5 py-2 pr-10 text-sm outline-none focus:border-[#9A6B0A]"
            />
            <button
              type="button"
              onClick={onTogglePassword}
              disabled={saving}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#78716C] hover:text-[#1C1917]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {password && (
            <p className="mt-1.5 text-[11px] text-[#78716C]">
              Strength:{" "}
              <span className="font-medium text-[#1C1917]">
                {String(passwordStrength)}
              </span>
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#44403C]">
            Confirm password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            disabled={saving}
            onChange={(e) => onConfirmPasswordChange(e.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-xl border border-[#E6E0D4] px-3.5 py-2 text-sm outline-none focus:border-[#9A6B0A]"
          />
        </div>
      </div>
    </SettingsSection>

    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE5DA] bg-white px-5 py-3.5 shadow-2xs">
      <p className="text-[11px] text-[#78716C]">
        Profile changes are saved to your account.
      </p>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(154,107,10,0.22)] transition hover:bg-[#7C5400] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Save className="h-3.5 w-3.5" />
        )}
        <span>{saving ? "Saving..." : "Save changes"}</span>
      </button>
    </div>
  </form>
);

export default SettingsForm;