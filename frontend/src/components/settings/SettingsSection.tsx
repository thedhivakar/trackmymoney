import React from "react";

export interface SettingsSectionProps {
    title: string;
    description?: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
    title,
    description,
    icon,
    children,
    footer,
}) => (
    <section className="overflow-hidden rounded-2xl border border-[#EAE5DA] bg-white shadow-2xs">
        <header className="flex items-center gap-3 border-b border-[#EFECE4] bg-[#FCFBF7] px-5 py-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]">
                {icon}
            </span>
            <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#1C1917]">{title}</h2>
                {description && (
                    <p className="mt-0.5 text-[11px] text-[#78716C]">
                        {description}
                    </p>
                )}
            </div>
        </header>

        <div className="p-5">{children}</div>

        {footer && (
            <div className="border-t border-[#EFECE4] bg-[#FCFBF7] px-5 py-3.5">
                {footer}
            </div>
        )}
    </section>
);

export default SettingsSection;
