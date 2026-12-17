import React from "react";

export interface PrimaryActionButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    icon?: React.ReactNode;
}

export const PrimaryActionButton: React.FC<PrimaryActionButtonProps> = ({
    icon,
    children,
    className = "",
    type = "button",
    ...props
}) => (
    <button
        type={type}
        {...props}
        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-4 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(154,107,10,0.28)] transition hover:bg-[#855C09] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()}
    >
        {icon}
        {children ? <span>{children}</span> : null}
    </button>
);

export default PrimaryActionButton;
