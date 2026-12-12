import React, { useRef, useState } from "react";
import {
    Download,
    FileText,
    Loader2,
    Paperclip,
    Trash2,
    UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import {
    MAX_RECEIPT_BYTES,
    RECEIPT_ACCEPT,
    formatFileSize,
    isImageReceipt,
    isPdfReceipt,
} from "./transactionDetailsUtils";

export interface ReceiptAttachmentProps {
    receiptName?: string;
    receiptDataUrl?: string;
    onChange: (name?: string, dataUrl?: string) => void;
}

export const ReceiptAttachment: React.FC<ReceiptAttachmentProps> = ({
    receiptName,
    receiptDataUrl,
    onChange,
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [reading, setReading] = useState(false);
    const [dragging, setDragging] = useState(false);

    const handleFile = (file: File) => {
        if (file.size > MAX_RECEIPT_BYTES) {
            toast.error("File is too large", {
                description: `Please choose a file under ${formatFileSize(
                    MAX_RECEIPT_BYTES
                )}.`,
            });
            return;
        }

        const isImage = file.type.startsWith("image/");
        const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
        if (!isImage && !isPdf) {
            toast.error("Unsupported file type", {
                description: "Upload an image (JPG, PNG, WEBP) or a PDF.",
            });
            return;
        }

        setReading(true);
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                onChange(file.name, reader.result);
                toast.success("Receipt attached", {
                    description: "Save the details to store it.",
                });
            } else {
                toast.error("Could not read that file", {
                    description: "Please try another file.",
                });
            }
            setReading(false);
        };
        reader.onerror = () => {
            toast.error("Could not read that file", {
                description: "Please try another file.",
            });
            setReading(false);
        };
        reader.readAsDataURL(file);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
        e.target.value = "";
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
    };

    const handleRemove = () => {
        onChange(undefined, undefined);
        toast.info("Receipt removed. Save the details to apply.");
    };

    const attached = Boolean(receiptDataUrl);
    const image = isImageReceipt(receiptDataUrl, receiptName);
    const pdf = isPdfReceipt(receiptDataUrl, receiptName);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                        <Paperclip className="h-3.5 w-3.5 text-[#9A6B0A]" />
                        Bill / Receipt Attachment
                    </h3>
                    <p className="mt-0.5 text-[11px] text-stone-500">
                        Drag &amp; drop or browse. Images and PDFs up to{" "}
                        {formatFileSize(MAX_RECEIPT_BYTES)}.
                    </p>
                </div>
                {attached && (
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 text-[11px] font-medium text-stone-600 transition hover:border-[#F0C4C0] hover:bg-[#FBEAE8] hover:text-[#A3201A]"
                    >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                    </button>
                )}
            </div>

            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`rounded-xl border border-dashed p-4 transition ${
                    dragging
                        ? "border-[#9A6B0A] bg-[#FDF8EA]"
                        : "border-[#DFD6C3] bg-[#FCFBF7]"
                }`}
            >
                {attached ? (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#EFECE4] bg-white px-3 py-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#FDF3D7] text-[#9A6B0A]">
                                    {pdf ? (
                                        <FileText className="h-4 w-4" />
                                    ) : (
                                        <Paperclip className="h-4 w-4" />
                                    )}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-[12px] font-semibold text-stone-800">
                                        {receiptName ?? "Attached bill"}
                                    </p>
                                    <p className="text-[10.5px] text-stone-500">
                                        {pdf ? "PDF document" : "Image receipt"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                                <a
                                    href={receiptDataUrl}
                                    download={receiptName ?? "bill-attachment"}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#EAE5DA] bg-white px-3 text-[11px] font-medium text-[#9A6B0A] transition hover:bg-[#FDF8EA]"
                                >
                                    <Download className="h-3 w-3" />
                                    <span>Download</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => inputRef.current?.click()}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[#9A6B0A] px-3 text-[11px] font-semibold text-white transition hover:bg-[#825806]"
                                >
                                    <UploadCloud className="h-3 w-3" />
                                    <span>Replace</span>
                                </button>
                            </div>
                        </div>

                        {image && (
                            <img
                                src={receiptDataUrl}
                                alt={receiptName ?? "Transaction bill"}
                                className="max-h-72 w-full rounded-lg border border-[#EFECE4] bg-[#FAF8F3] object-contain"
                            />
                        )}
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        disabled={reading}
                        className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg px-4 py-8 text-center transition hover:bg-[#FDF8EA] disabled:opacity-60"
                    >
                        <span className="grid h-11 w-11 place-items-center rounded-full border border-[#F4E3B2] bg-[#FDF3D7] text-[#9A6B0A]">
                            {reading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <UploadCloud className="h-5 w-5" />
                            )}
                        </span>
                        <span className="text-xs font-semibold text-stone-800">
                            {reading ? "Reading file..." : "Upload a bill or receipt"}
                        </span>
                        <span className="text-[11px] text-stone-500">
                            Click to browse or drop a file here
                        </span>
                    </button>
                )}

                <input
                    ref={inputRef}
                    type="file"
                    accept={RECEIPT_ACCEPT}
                    onChange={handleInputChange}
                    className="hidden"
                />
            </div>
        </div>
    );
};

export default ReceiptAttachment;
