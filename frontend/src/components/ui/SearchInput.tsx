import React from "react";
import { Search } from "lucide-react";

export interface SearchInputProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
    value: string;
    onChange: (value: string) => void;
    containerClassName?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
    value,
    onChange,
    placeholder = "Search...",
    className = "",
    containerClassName = "",
    "aria-label": ariaLabel,
    ...props
}) => (
    <div className={`relative w-full flex-1 ${containerClassName}`.trim()}>
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A8A29E]" />
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={ariaLabel ?? placeholder}
            {...props}
            className={`h-9 w-full rounded-xl border border-[#EAE5DA] bg-white pr-3 pl-8 text-xs text-stone-800 placeholder-[#A8A29E] focus:border-[#9A6B0A] focus:outline-none ${className}`.trim()}
        />
    </div>
);

export default SearchInput;
