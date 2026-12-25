import React from "react";

export interface PageHeaderProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    action?: React.ReactNode;
    className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    action,
    className = "",
}) => (
    <div className={`flex flex-wrap items-center justify-between gap-4 ${className}`.trim()}>
        <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#1C1917] sm:text-2xl">
                {title}
            </h1>
            {subtitle ? (
                <p className="mt-0.5 text-xs text-[#78716C]">{subtitle}</p>
            ) : null}
        </div>
        {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
);

export default PageHeader;
