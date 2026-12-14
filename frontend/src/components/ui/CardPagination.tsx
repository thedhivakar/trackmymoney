import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE_OPTIONS = [6, 9, 12, 24];

export interface CardPaginationProps {
    filteredCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
    entityLabel: string;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
}

export const CardPagination: React.FC<CardPaginationProps> = ({
    filteredCount,
    pageSize,
    currentPage,
    totalPages,
    entityLabel,
    onPageChange,
    onPageSizeChange,
}) => {
    const showingStart = filteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const showingEnd = Math.min(filteredCount, currentPage * pageSize);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE5DA] bg-white px-3 py-3 text-xs text-[#78716C] sm:px-5">
            <div>
                Showing{" "}
                <span className="font-semibold text-[#1C1917]">
                    {showingStart}–{showingEnd}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#1C1917]">
                    {filteredCount}
                </span>{" "}
                {entityLabel}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <label className="flex items-center gap-1.5">
                    <span className="text-[11.5px] text-[#78716C]">Rows</span>
                    <select
                        value={pageSize}
                        onChange={(event) =>
                            onPageSizeChange(Number(event.target.value))
                        }
                        className="h-8 cursor-pointer rounded-lg border border-[#EAE5DA] bg-white px-2 text-[11.5px] font-medium text-stone-700 focus:border-[#9A6B0A] focus:outline-none"
                    >
                        {PAGE_SIZE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={currentPage <= 1}
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="px-1 text-[11.5px] font-semibold tabular-nums text-[#57534E]">
                        {currentPage} / {totalPages}
                    </span>
                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={currentPage >= totalPages}
                        onClick={() =>
                            onPageChange(Math.min(totalPages, currentPage + 1))
                        }
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#EAE5DA] bg-white text-stone-700 transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CardPagination;
