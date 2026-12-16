import React from "react";

export type BadgeTone = "gray" | "gold" | "green" | "red" | "blue" | "purple";

export interface BadgeProps {
    children: React.ReactNode;
    tone?: BadgeTone;
    className?: string;
    title?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
    gray: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
    gold: "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]",
    green: "border-[#BFDBCB] bg-[#E4F1EA] text-[#0B4F3A]",
    red: "border-[#F0C4C0] bg-[#FBEAE8] text-[#A3201A]",
    blue: "border-[#D6E2F5] bg-[#E8EEF9] text-[#2F5AA8]",
    purple: "border-[#E2D8F3] bg-[#F0EAFB] text-[#6B46C1]",
};

export const Badge: React.FC<BadgeProps> = ({
    children,
    tone = "gray",
    className = "",
    title,
}) => (
    <span
        title={title}
        className={`inline-flex items-center justify-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
        {children}
    </span>
);

export default Badge;
