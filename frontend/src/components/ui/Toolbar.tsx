import React from "react";

export interface ToolbarProps {
    left?: React.ReactNode;
    right?: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
}

export const Toolbar: React.FC<ToolbarProps> = ({
    left,
    right,
    children,
    className = "",
}) => {
    if (children) {
        return (
            <div
                className={`flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between ${className}`.trim()}
            >
                {children}
            </div>
        );
    }

    return (
        <div
            className={`flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between ${className}`.trim()}
        >
            {left ? <div className="flex flex-wrap items-center gap-2">{left}</div> : <div />}
            {right ? <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">{right}</div> : null}
        </div>
    );
};

export default Toolbar;
