import React from "react";
import { Eye, EyeOff } from "lucide-react";
import { PASSWORD_HINT, type PasswordStrength } from "./settingsUtils";

export interface SecurityFieldsProps {
    password: string;
    confirmPassword: string;
    showPassword: boolean;
    saving: boolean;
    passwordStrength: PasswordStrength;
    onPasswordChange: (value: string) => void;
    onConfirmPasswordChange: (value: string) => void;
    onTogglePassword: () => void;
}

const INPUT_CLASSES =
    "h-10 w-full rounded-xl border border-[#EAE5DA] bg-white px-3.5 pr-12 text-xs text-[#1C1917] placeholder-[#B5AD98] focus:border-[#9A6B0A] focus:outline-none disabled:opacity-60";

const STRENGTH_SEGMENTS = [1, 2, 3, 4] as const;

export const SecurityFields: React.FC<SecurityFieldsProps> = ({
    password,
    confirmPassword,
    showPassword,
    saving,
    passwordStrength,
    onPasswordChange,
    onConfirmPasswordChange,
    onTogglePassword,
}) => {
    const mismatch =
        confirmPassword.length > 0 && password !== confirmPassword;

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="settings-password"
                        className="mb-1.5 block text-xs font-semibold text-[#1C1917]"
                    >
                        New password
                    </label>
                    <div className="relative flex items-center">
                        <input
                            id="settings-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => onPasswordChange(e.target.value)}
                            placeholder="Leave blank to keep current"
                            autoComplete="new-password"
                            disabled={saving}
                            className={INPUT_CLASSES}
                        />
                        <button
                            type="button"
                            onClick={onTogglePassword}
                            aria-label={
                                showPassword ? "Hide password" : "Show password"
                            }
                            className="absolute right-3 cursor-pointer text-[#78716C] transition hover:text-[#1C1917]"
                        >
                            {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="settings-confirm-password"
                        className="mb-1.5 block text-xs font-semibold text-[#1C1917]"
                    >
                        Confirm password
                    </label>
                    <div className="relative flex items-center">
                        <input
                            id="settings-confirm-password"
                            type={showPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) =>
                                onConfirmPasswordChange(e.target.value)
                            }
                            placeholder="Re-type new password"
                            autoComplete="new-password"
                            disabled={saving}
                            className={INPUT_CLASSES}
                        />
                        {mismatch && (
                            <span className="absolute right-3 text-[10px] font-semibold text-[#A3201A]">
                                Mismatch
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {password.length > 0 && (
                <div>
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-medium text-[#78716C]">
                            Password strength
                        </span>
                        <span
                            className={`text-[10.5px] font-semibold ${passwordStrength.textClass}`}
                        >
                            {passwordStrength.label}
                        </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                        {STRENGTH_SEGMENTS.map((segment) => (
                            <span
                                key={segment}
                                className={`h-1.5 flex-1 rounded-full ${
                                    segment <= passwordStrength.score
                                        ? passwordStrength.barClass
                                        : "bg-[#EFECE4]"
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            <p className="text-[10.5px] text-[#A8A29E]">{PASSWORD_HINT}</p>
        </div>
    );
};

export default SecurityFields;
