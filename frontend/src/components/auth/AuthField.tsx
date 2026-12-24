import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export interface AuthFieldProps {
    id: string;
    label: string;
    type?: "text" | "password" | "email";
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    autoComplete?: string;
    error?: string;
    disabled?: boolean;
    hint?: string;
}

export const AuthField: React.FC<AuthFieldProps> = ({
    id,
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    autoComplete,
    error,
    disabled = false,
    hint,
}) => {
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword && revealed ? "text" : type;

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-[#1d1809]">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type={inputType}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    disabled={disabled}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
                    className={`h-11 w-full rounded-xl border bg-[#FCFBF7] px-3.5 text-sm text-[#1d1809] placeholder:text-[#aca490] transition focus:bg-white focus:outline-none focus:ring-4 disabled:opacity-60 ${
                        isPassword ? "pr-11" : ""
                    } ${
                        error
                            ? "border-[#dc2626] focus:border-[#dc2626] focus:ring-[#dc2626]/10"
                            : "border-[#e5dec9] focus:border-[#9a6300] focus:ring-[#d4a017]/15"
                    }`}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setRevealed((prev) => !prev)}
                        aria-label={revealed ? "Hide password" : "Show password"}
                        className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8b8270] transition hover:text-[#1d1809]"
                    >
                        {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                )}
            </div>
            {error ? (
                <p id={`${id}-error`} className="mt-1.5 text-[12px] text-[#dc2626]">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1.5 text-[12px] text-[#8b8270]">
                    {hint}
                </p>
            ) : null}
        </div>
    );
};

export default AuthField;
