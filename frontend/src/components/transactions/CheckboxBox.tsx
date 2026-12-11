import React from "react";
import { Check } from "lucide-react";

export interface CheckboxBoxProps {
    checked: boolean;
    ariaLabel: string;
    onChange: () => void;
}

export const CheckboxBox: React.FC<CheckboxBoxProps> = ({
    checked,
    ariaLabel,
    onChange,
}) => (
    <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={ariaLabel}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onChange();
        }}
        className={`flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition ${
            checked
                ? "border-[#9A6B0A] bg-[#9A6B0A] text-white"
                : "border-[#C8C2B6] bg-white hover:border-[#9A6B0A]"
        }`}
    >
        {checked && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
    </button>
);

export default CheckboxBox;
