import React from "react";
import type { ChangeEvent, FormEvent, RefObject } from "react";
import { Loader2, Save, UserRound } from "lucide-react";
import { ProfileFields } from "./ProfileFields";
import { ProfilePhotoSection } from "./ProfilePhotoSection";
import { SettingsSection } from "./SettingsSection";

export interface SettingsFormProps {
  name: string;
  username: string;
  avatarUrl: string | null;
  displayName: string;
  initials: string;
  saving: boolean;
  photoBusy?: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onNameChange: (value: string) => void;
  onUsernameChange: (value: string) => void;
  onChoosePhoto: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export const SettingsForm: React.FC<SettingsFormProps> = ({
  name,
  username,
  avatarUrl,
  displayName,
  initials,
  saving,
  photoBusy = false,
  fileInputRef,
  onNameChange,
  onUsernameChange,
  onChoosePhoto,
  onFileChange,
  onRemovePhoto,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="space-y-5">
    <SettingsSection
      icon={<UserRound className="h-4 w-4" />}
      title="Profile"
      description="Manage your photo and account details."
    >
      <div className="space-y-5">
        <ProfilePhotoSection
          avatarUrl={avatarUrl}
          displayName={displayName}
          initials={initials}
          saving={saving || photoBusy}
          fileInputRef={fileInputRef}
          onChoosePhoto={onChoosePhoto}
          onFileChange={onFileChange}
          onRemovePhoto={onRemovePhoto}
        />

        <hr className="border-[#EFECE4]" />

        <ProfileFields
          name={name}
          username={username}
          saving={saving || photoBusy}
          onNameChange={onNameChange}
          onUsernameChange={onUsernameChange}
        />
      </div>
    </SettingsSection>

    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE5DA] bg-white px-5 py-3.5 shadow-2xs">
      <p className="text-[11px] text-[#78716C]">
        Photo changes save immediately. Name and username save with the button.
      </p>
      <button
        type="submit"
        disabled={saving || photoBusy}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#9A6B0A] px-5 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(154,107,10,0.22)] transition hover:bg-[#7C5400] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
        <span>{saving ? "Saving..." : "Save changes"}</span>
      </button>
    </div>
  </form>
);

export default SettingsForm;
