import React from "react";

const Block: React.FC<{ className: string }> = ({ className }) => (
    <div className={`animate-pulse rounded-xl bg-[#EFECE4] ${className}`} />
);

export const AdminSkeleton: React.FC = () => (
    <div className="space-y-5 sm:space-y-6">
        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-6">
            <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                    <Block className="h-3 w-32" />
                    <Block className="h-11 w-40" />
                    <Block className="h-3 w-56" />
                    <div className="grid grid-cols-4 gap-2 pt-2">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Block key={index} className="h-12" />
                        ))}
                    </div>
                </div>
                <Block className="h-52" />
            </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
                <Block className="h-4 w-36" />
                <Block className="mt-2 h-3 w-56" />
                <div className="mt-5 flex h-36 items-end gap-2">
                    {[
                        42, 68, 34, 82, 55, 72, 46, 90, 38, 62, 52, 76, 44, 66,
                    ].map((height, index) => (
                        <div
                            key={index}
                            className="flex-1 animate-pulse rounded-t bg-[#EFECE4]"
                            style={{ height: `${height}%` }}
                        />
                    ))}
                </div>
            </div>
            <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
                <Block className="h-4 w-32" />
                <Block className="mt-2 h-3 w-52" />
                <Block className="mt-4 h-24" />
                <div className="mt-4 space-y-3">
                    <Block className="h-6" />
                    <Block className="h-6" />
                    <Block className="h-6" />
                </div>
            </div>
        </div>

        <div className="rounded-2xl border border-[#EAE5DA] bg-white p-5">
            <div className="flex items-center justify-between">
                <Block className="h-5 w-40" />
                <Block className="h-9 w-56" />
            </div>
            <div className="mt-4 space-y-2">
                {Array.from({ length: 6 }).map((_, index) => (
                    <Block key={index} className="h-11" />
                ))}
            </div>
        </div>
    </div>
);

export default AdminSkeleton;
