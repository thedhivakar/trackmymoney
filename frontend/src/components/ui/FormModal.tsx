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
    maxWidthClass = "max-w-4xl",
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-3 backdrop-blur-sm sm:p-5"
            onClick={onClose}
        >
            <div
                className={`font-inter flex max-h-[92vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white text-stone-900 shadow-2xl`}
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
            >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-100 bg-white px-5 py-4 sm:px-7">
                    <div className="flex min-w-0 items-center gap-3">
                        {icon && (
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-700">
                                {icon}
                            </span>
                        )}
                        <div className="min-w-0">
                            <h2
                                id={titleId}
                                className="truncate text-lg font-semibold tracking-tight text-stone-900"
                            >
                                {title}
                            </h2>
                            {subtitle && (
                                <p className="mt-0.5 truncate text-xs text-stone-500">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto bg-stone-50/40 px-5 py-5 sm:px-7 sm:py-6">{children}</div>
            </div>
        </div>
    );
};

export default FormModal;
