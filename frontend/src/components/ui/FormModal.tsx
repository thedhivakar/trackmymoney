import React, { useEffect, useId } from "react";
import { X } from "lucide-react";

export interface FormModalProps {
    open: boolean;
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    onClose: () => void;
    children: React.ReactNode;
    maxWidthClass?: string;
}

export const FormModal: React.FC<FormModalProps> = ({
    open,
    title,
    subtitle,
    icon,
    onClose,
    children,
    maxWidthClass = "max-w-lg",
}) => {
    const titleId = useId();

    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handleKey);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKey);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-3 backdrop-blur-[2px] sm:p-4"
            onClick={onClose}
        >
            <div
                className={`font-inter max-h-[calc(100dvh-1.5rem)] w-full ${maxWidthClass} overflow-y-auto rounded-2xl border border-[#EAE5DA] bg-white text-[#1C1917] shadow-2xl sm:max-h-[90vh] sm:rounded-3xl`}
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
            >
                <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#EFECE4] bg-white px-4 py-3.5 sm:px-5 sm:py-4">
                    <div className="flex min-w-0 items-center gap-3">
                        {icon && (
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FDF3D7] text-[#9A6B0A]">
                                {icon}
                            </span>
                        )}
                        <div className="min-w-0">
                            <h2
                                id={titleId}
                                className="truncate text-sm font-semibold text-[#1C1917]"
                            >
                                {title}
                            </h2>
                            {subtitle && (
                                <p className="mt-0.5 truncate text-[11px] text-[#78716C]">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#78716C] transition hover:bg-[#F5F2EB] hover:text-[#1C1917]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="px-4 py-4 sm:px-5">{children}</div>
            </div>
        </div>
    );
};

export default FormModal;
