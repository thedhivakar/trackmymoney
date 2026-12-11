import React from "react";
import {
    Download,
    Loader2,
    Plus,
    ReceiptText,
    Rows2,
    Rows3,
    Trash2,
    X,
} from "lucide-react";

export interface TransactionPageHeaderProps {
    selectedCount: number;
    bulkDeleting: boolean;
    exportCount: number;
    dense: boolean;
    onBulkDelete: () => void;
    onClearSelection: () => void;
    onToggleDense: () => void;
    onExport: () => void;
    onAddTransaction: () => void;
}

export const TransactionPageHeader: React.FC<TransactionPageHeaderProps> = ({
    selectedCount,
    bulkDeleting,
    exportCount,
    dense,
    onBulkDelete,
    onClearSelection,
    onToggleDense,
    onExport,
    onAddTransaction,
}) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]">
                <ReceiptText className="h-5 w-5" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Transactions
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Track your income and expenses, stay in control of your
                    money.
                </p>
            </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
            {selectedCount > 0 && (
                <>
                    <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-3 text-[11px] font-semibold text-[#9A6B0A]">
                        {selectedCount} selected
                        <button
                            type="button"
                            onClick={onClearSelection}
                            aria-label="Clear selection"
                            className="cursor-pointer rounded-full p-0.5 transition hover:bg-[#FCEBBE]"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </span>
                    <button
                        type="button"
                        disabled={bulkDeleting}
                        onClick={onBulkDelete}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-[#C8372D] transition hover:bg-rose-100 disabled:opacity-50"
                    >
                        {bulkDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>
                            {bulkDeleting
                                ? "Deleting..."
                                : `Delete (${selectedCount})`}
                        </span>
                    </button>
                </>
            )}

            <button
                type="button"
                onClick={onToggleDense}
                aria-pressed={dense}
                title={dense ? "Switch to comfortable rows" : "Switch to compact rows"}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3.5 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
            >
                {dense ? (
                    <Rows2 className="h-3.5 w-3.5" />
                ) : (
                    <Rows3 className="h-3.5 w-3.5" />
                )}
                <span>{dense ? "Comfort" : "Compact"}</span>
            </button>

            <button
                type="button"
                onClick={onExport}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3.5 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
            >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
                {exportCount > 0 && (
                    <span className="rounded-full bg-[#F5F2EB] px-1.5 py-0.5 text-[10px] text-[#78716C]">
                        {exportCount}
                    </span>
                )}
            </button>

            <button
                type="button"
                onClick={onAddTransaction}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-4 text-xs font-semibold text-[#9A6B0A] shadow-2xs transition hover:bg-[#FCEBBE]"
            >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Transaction</span>
            </button>
        </div>
    </div>
);

export default TransactionPageHeader;
