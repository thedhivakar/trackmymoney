import React from "react";
import {
    ArrowLeft,
    Copy,
    Loader2,
    Pencil,
    Trash2,
} from "lucide-react";

export interface DetailsHeaderProps {
    transactionId: string;
    canDelete: boolean;
    saving: boolean;
    onBack: () => void;
    onEdit: () => void;
    onDuplicate: () => void;
    onCopyId: () => void;
    onDelete: () => void;
}

export const DetailsHeader: React.FC<DetailsHeaderProps> = ({
    transactionId,
    canDelete,
    saving,
    onBack,
    onEdit,
    onDuplicate,
    onCopyId,
    onDelete,
}) => (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-4 text-xs font-medium text-stone-700 transition hover:bg-[#FCFBF7]"
        >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Transactions</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
            <button
                type="button"
                onClick={onCopyId}
                title="Copy transaction ID"
                className="inline-flex h-9 max-w-[16rem] cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-[#FCFBF7] px-3 font-mono text-[11px] text-stone-500 transition hover:border-[#D9D2C4] hover:text-stone-700"
            >
                <span className="truncate">ID: {transactionId}</span>
                <Copy className="h-3 w-3 shrink-0" />
            </button>

            <button
                type="button"
                onClick={onEdit}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3.5 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
            >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
            </button>

            <button
                type="button"
                onClick={onDuplicate}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3.5 text-xs font-semibold text-stone-700 transition hover:bg-[#FCFBF7]"
            >
                <Copy className="h-3.5 w-3.5" />
                <span>Duplicate</span>
            </button>

            {canDelete && (
                <button
                    type="button"
                    disabled={saving}
                    onClick={onDelete}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#F0C4C0] bg-[#FBEAE8] px-4 text-xs font-semibold text-[#A3201A] transition hover:bg-[#F6D9D5] disabled:opacity-50"
                >
                    {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span>Delete</span>
                </button>
            )}
        </div>
    </div>
);

export default DetailsHeader;
