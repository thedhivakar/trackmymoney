import React, { useMemo, useState } from "react";
import {
    Check,
    CreditCard,
    Hash,
    Loader2,
    MapPin,
    Plus,
    StickyNote,
    Tags,
} from "lucide-react";
import type { Transaction } from "../../types/finance";
import {
    TAG_SUGGESTIONS,
    parseTagsInput,
} from "./transactionDetailsUtils";

export type ExtraDetailsPatch = Pick<
    Transaction,
    "paymentMode" | "referenceId" | "location" | "tags" | "notes"
>;

interface DetailsSnapshot {
    paymentMode: string;
    referenceId: string;
    location: string;
    tagsInput: string;
    notes: string;
}

const snapshotFromTransaction = (transaction: Transaction): DetailsSnapshot => ({
    paymentMode: transaction.paymentMode ?? "",
    referenceId: transaction.referenceId ?? "",
    location: transaction.location ?? "",
    tagsInput: (transaction.tags ?? []).join(", "),
    notes: transaction.notes ?? "",
});

const toPatch = (values: DetailsSnapshot): ExtraDetailsPatch => {
    const tags = parseTagsInput(values.tagsInput);
    return {
        paymentMode: values.paymentMode.trim() || undefined,
        referenceId: values.referenceId.trim() || undefined,
        location: values.location.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        notes: values.notes.trim() || undefined,
    };
};

const snapshotsMatch = (a: DetailsSnapshot, b: DetailsSnapshot): boolean =>
    a.paymentMode.trim() === b.paymentMode.trim() &&
    a.referenceId.trim() === b.referenceId.trim() &&
    a.location.trim() === b.location.trim() &&
    parseTagsInput(a.tagsInput).join("|").toLowerCase() ===
        parseTagsInput(b.tagsInput).join("|").toLowerCase() &&
    a.notes.trim() === b.notes.trim();

export interface ExtraDetailsFormProps {
    transaction: Transaction;
    saving: boolean;
    dirtyOverride?: boolean;
    onSave: (patch: ExtraDetailsPatch) => Promise<boolean> | boolean;
    onCancel: () => void;
}

const inputClasses =
    "h-9 w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A] focus:outline-none";

const labelClasses =
    "mb-1 flex items-center gap-1 text-[11.5px] font-medium text-stone-700";

export const ExtraDetailsForm: React.FC<ExtraDetailsFormProps> = ({
    transaction,
    saving,
    dirtyOverride = false,
    onSave,
    onCancel,
}) => {
    const [baseline, setBaseline] = useState<DetailsSnapshot>(() =>
        snapshotFromTransaction(transaction)
    );
    const [values, setValues] = useState<DetailsSnapshot>(() =>
        snapshotFromTransaction(transaction)
    );
    const [submitting, setSubmitting] = useState(false);

    const dirty = !snapshotsMatch(values, baseline) || dirtyOverride;
    const tags = useMemo(() => parseTagsInput(values.tagsInput), [values.tagsInput]);

    const update = <K extends keyof DetailsSnapshot>(
        key: K,
        value: DetailsSnapshot[K]
    ) => {
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    const addTag = (tag: string) => {
        if (tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
            return;
        }
        update("tagsInput", [...tags, tag].join(", "));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!dirty || submitting) return;
        setSubmitting(true);
        try {
            const ok = await onSave(toPatch(values));
            if (ok) setBaseline(values);
        } finally {
            setSubmitting(false);
        }
    };

    const busy = saving || submitting;

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#EAE5DA] bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.02)] sm:p-6"
        >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EFECE4] pb-3.5">
                <div>
                    <h2 className="text-sm font-semibold text-stone-900">
                        Extra details
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500">
                        Add payment context, references, tags and notes to keep
                        this record searchable.
                    </p>
                </div>
                {dirty && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F4E3B2] bg-[#FDF3D7] px-2.5 py-1 text-[10.5px] font-semibold text-[#9A6B0A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#9A6B0A]" />
                        Unsaved changes
                    </span>
                )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClasses}>
                        <CreditCard className="h-3 w-3 text-[#9A6B0A]" />
                        <span>Payment channel / mode</span>
                    </label>
                    <input
                        type="text"
                        value={values.paymentMode}
                        onChange={(e) => update("paymentMode", e.target.value)}
                        placeholder="e.g., UPI QR, GPay, IMPS, Auto-Debit"
                        className={inputClasses}
                    />
                </div>

                <div>
                    <label className={labelClasses}>
                        <Hash className="h-3 w-3 text-[#9A6B0A]" />
                        <span>Reference / UTR / Invoice ID</span>
                    </label>
                    <input
                        type="text"
                        value={values.referenceId}
                        onChange={(e) => update("referenceId", e.target.value)}
                        placeholder="e.g., UTR/634910442190 or INV-104"
                        className={`${inputClasses} font-mono text-[11px]`}
                    />
                </div>

                <div>
                    <label className={labelClasses}>
                        <MapPin className="h-3 w-3 text-[#9A6B0A]" />
                        <span>Location / branch</span>
                    </label>
                    <input
                        type="text"
                        value={values.location}
                        onChange={(e) => update("location", e.target.value)}
                        placeholder="e.g., T. Nagar, Chennai"
                        className={inputClasses}
                    />
                </div>

                <div>
                    <label className={labelClasses}>
                        <Tags className="h-3 w-3 text-[#9A6B0A]" />
                        <span>Tags (comma-separated)</span>
                    </label>
                    <input
                        type="text"
                        value={values.tagsInput}
                        onChange={(e) => update("tagsInput", e.target.value)}
                        placeholder="e.g., bill-attached, reimbursable"
                        className={inputClasses}
                    />
                </div>

                <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {TAG_SUGGESTIONS.map((tag) => {
                            const active = tags.some(
                                (existing) =>
                                    existing.toLowerCase() === tag.toLowerCase()
                            );
                            return (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() => addTag(tag)}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition ${
                                        active
                                            ? "border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]"
                                            : "border-[#EAE5DA] bg-white text-[#78716C] hover:border-[#D9D2C4] hover:text-stone-700"
                                    }`}
                                >
                                    {active ? (
                                        <Check className="h-2.5 w-2.5" />
                                    ) : (
                                        <Plus className="h-2.5 w-2.5" />
                                    )}
                                    {tag}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="sm:col-span-2">
                    <div className="mb-1 flex items-center justify-between">
                        <label className={`${labelClasses} mb-0`}>
                            <StickyNote className="h-3 w-3 text-[#9A6B0A]" />
                            <span>Detailed notes / breakdown</span>
                        </label>
                        <span className="text-[10.5px] tabular-nums text-[#A8A29E]">
                            {values.notes.length}/600
                        </span>
                    </div>
                    <textarea
                        rows={4}
                        maxLength={600}
                        value={values.notes}
                        onChange={(e) => update("notes", e.target.value)}
                        placeholder="Add itemized notes, warranty info, split share, or reminder details..."
                        className="w-full rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] p-3 text-xs text-stone-900 placeholder-stone-400 focus:border-[#9A6B0A] focus:outline-none"
                    />
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFECE4] pt-4">
                <span className="text-[11px] text-stone-500">
                    {dirty
                        ? "You have unsaved changes."
                        : "All extra details are saved."}
                </span>
                <div className="flex items-center gap-2 text-xs">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-9 cursor-pointer rounded-full border border-[#EAE5DA] bg-white px-4 font-medium text-stone-700 transition hover:bg-stone-50"
                    >
                        Back
                    </button>
                    <button
                        type="submit"
                        disabled={!dirty || busy}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#9A6B0A] px-5 font-semibold text-white shadow-xs transition hover:bg-[#825806] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Check className="h-3.5 w-3.5" />
                        )}
                        <span>{busy ? "Saving..." : "Save details"}</span>
                    </button>
                </div>
            </div>
        </form>
    );
};

export default ExtraDetailsForm;
