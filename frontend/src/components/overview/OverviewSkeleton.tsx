import React from "react";

const SkeletonBlock: React.FC<{ className: string }> = ({ className }) => (
    <div
        className={`animate-pulse rounded-2xl border border-[#EAE5DA] bg-[#FCFBF7] ${className}`}
    />
);

export const OverviewSkeleton: React.FC = () => (
    <div className="space-y-4" aria-label="Loading overview" role="status">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
                <SkeletonBlock key={index} className="h-28" />
            ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SkeletonBlock className="h-72 lg:col-span-2" />
            <SkeletonBlock className="h-72" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SkeletonBlock className="h-64 lg:col-span-2" />
            <SkeletonBlock className="h-64" />
        </div>
    </div>
);

export default OverviewSkeleton;
