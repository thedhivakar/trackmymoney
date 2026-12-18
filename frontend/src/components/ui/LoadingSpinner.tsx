import React from "react";
import { Loader2 } from "lucide-react";

export interface LoadingSpinnerProps {
    label?: string;
    className?: string;
    spinnerClassName?: string;
    fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    label = "Loading...",
    className = "",
    spinnerClassName = "h-5 w-5 text-[#9A6B0A]",
    fullScreen = false,
}) => (
    <span
        role="status"
        aria-live="polite"
        className={[
            "flex items-center justify-center gap-2 text-xs text-[#78716C]",
            fullScreen ? "min-h-screen bg-[#FAF8F3]" : "",
            className,
        ]
            .filter(Boolean)
            .join(" ")}
    >
        <Loader2 className={`animate-spin ${spinnerClassName}`.trim()} />
        {label && <span>{label}</span>}
    </span>
);

export default LoadingSpinner;
