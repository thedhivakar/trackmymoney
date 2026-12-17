import React from "react";

export interface SelectDropdownOption {
    value: string;
    label: string;
}

export interface SelectDropdownProps
    extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
    value: string;
    onChange: (value: string) => void;
    options: SelectDropdownOption[];
}

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
    value,
    onChange,
    options,
    className = "",
    ...props
}) => (
    <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
        className={`h-9 w-full cursor-pointer rounded-xl border border-[#EAE5DA] bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none sm:w-auto ${className}`.trim()}
    >
        {options.map((option) => (
            <option key={option.value} value={option.value}>
                {option.label}
            </option>
        ))}
    </select>
);

export default SelectDropdown;
