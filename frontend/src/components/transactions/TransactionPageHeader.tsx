import React from "react";
import { Download, Loader2, Plus, Trash2, X } from "lucide-react";

export interface TransactionPageHeaderProps {
    selectedCount: number;
    bulkDeleting: boolean;
    exporting?: boolean;
    exportDisabled?: boolean;
    onBulkDelete: () => void;
    onClearSelection: () => void;
    onExport: () => void;
    onAddTransaction: () => void;
}

export const TransactionPageHeader: React.FC<TransactionPageHeaderProps> = ({
    selectedCount,
    bulkDeleting,
    exporting = false,
    exportDisabled = false,
    onBulkDelete,
    onClearSelection,
    onExport,
    onAddTransaction,
}) => (
    <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    Transactions
                </h1>
                <p className="mt-0.5 text-xs text-[#78716C]">
                    Track income, expenses, and transfers between your accounts.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={onExport}
                    disabled={exportDisabled || exporting}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#EAE5DA] bg-white px-3.5 text-xs font-semibold text-[#44403C] transition hover:bg-[#FAF7F0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {exporting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Download className="h-3.5 w-3.5 text-[#78716C]" />
                    )}
                    <span>{exporting ? "Exporting..." : "Export CSV"}</span>
                </button>

                <button
                    type="button"
                    onClick={onAddTransaction}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9A6B0A] px-4 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(154,107,10,0.28)] transition hover:bg-[#855C09] active:scale-[0.99]"
                >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Transaction</span>
                </button>
            </div>
        </div>

        {selectedCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E2D8] bg-[#FAF8F3] px-3.5 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
                    <span className="min-w-4 text-[11px] font-bold tabular-nums text-[#1C1917]">
                        {selectedCount}
                    </span>
                    transaction{selectedCount === 1 ? "" : "s"} selected
                </span>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onClearSelection}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11.5px] font-semibold text-[#78716C] transition hover:bg-white/70 hover:text-[#1C1917]"
                    >
                        <X className="h-3 w-3" />
                        <span>Clear</span>
                    </button>
                    <button
                        type="button"
                        disabled={bulkDeleting}
                        onClick={onBulkDelete}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#F0C4C0] bg-white px-3 text-[11.5px] font-semibold text-[#A3201A] transition hover:bg-[#FBEAE8] disabled:opacity-50"
                    >
                        {bulkDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>
                            {bulkDeleting
                                ? "Deleting..."
                                : `Delete selected (${selectedCount})`}
                        </span>
                    </button>
                </div>
            </div>
        )}
    </div>
);

export default TransactionPageHeader;
