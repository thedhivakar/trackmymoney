import React from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

export interface ConfirmDeleteDialogProps {
    title: string;
    saving: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export const ConfirmDeleteDialog: React.FC<ConfirmDeleteDialogProps> = ({
    title,
    saving,
    onCancel,
    onConfirm,
}) => (
    <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
        onClick={saving ? undefined : onCancel}
    >
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[#EAE5DA] bg-white p-5 text-stone-900 shadow-2xl"
        >
            <div className="flex items-start justify-between gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FBEAE8] text-[#A3201A]">
                    <AlertTriangle className="h-5 w-5" />
                </span>
                <button
                    type="button"
                    aria-label="Close dialog"
                    disabled={saving}
                    onClick={onCancel}
                    className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-stone-500 transition hover:bg-stone-100 disabled:opacity-50"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            </div>

            <h2
                id="confirm-delete-title"
                className="mt-3 text-sm font-semibold text-stone-900"
            >
                Delete this transaction?
            </h2>
            <p className="mt-1 text-xs text-stone-500">
                <span className="font-semibold text-stone-700">{title}</span> will
                be permanently removed. This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-end gap-2 text-xs">
                <button
                    type="button"
                    disabled={saving}
                    onClick={onCancel}
                    className="h-9 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-4 font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    disabled={saving}
                    onClick={onConfirm}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#A3201A] px-4 font-semibold text-white transition hover:bg-[#871A15] disabled:opacity-50"
                >
                    {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                    )}
                    <span>{saving ? "Deleting..." : "Delete"}</span>
                </button>
            </div>
        </div>
    </div>
);

export default ConfirmDeleteDialog;
