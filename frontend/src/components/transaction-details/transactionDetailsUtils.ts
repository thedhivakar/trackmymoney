import type { Transaction } from "../../types/finance";
import { formatINR } from "../transactions/transactionUtils";

export { formatINR };

export const formatSignedSpacedINR = (amount: number): string => {
    const formatted = formatINR(amount);
    return amount < 0 ? `- ₹${formatted}` : `+ ₹${formatted}`;
};

export const parseTagsInput = (input: string): string[] => {
    const seen = new Set<string>();
    input
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .forEach((tag) => {
            const key = tag.toLowerCase();
            if (!seen.has(key)) seen.add(key);
        });
    return Array.from(seen);
};

export const normalizeTagsForCompare = (input: string): string =>
    parseTagsInput(input).sort().join("|").toLowerCase();

export const TAG_SUGGESTIONS = [
    "bill-attached",
    "reimbursable",
    "monthly",
    "business",
    "gift",
    "subscription",
] as const;

export const MAX_RECEIPT_BYTES = 3 * 1024 * 1024;
export const RECEIPT_ACCEPT = "image/*,.pdf";

const IMAGE_EXTENSIONS = /\.(png|jpe?g|webp|gif|bmp|avif)$/i;
const IMAGE_DATA_URL = /^data:image\//;

export const isImageReceipt = (
    receiptDataUrl?: string,
    receiptName?: string
): boolean =>
    (Boolean(receiptDataUrl) && IMAGE_DATA_URL.test(receiptDataUrl ?? "")) ||
    Boolean(receiptName?.match(IMAGE_EXTENSIONS));

export const isPdfReceipt = (
    receiptDataUrl?: string,
    receiptName?: string
): boolean =>
    Boolean(receiptDataUrl?.startsWith("data:application/pdf")) ||
    Boolean(receiptName?.match(/\.pdf$/i));

export const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const getQuickFacts = (transaction: Transaction) => [
    {
        label: "Payment mode",
        value: transaction.paymentMode?.trim() || "Not set",
    },
    {
        label: "Reference",
        value: transaction.referenceId?.trim() || "Not set",
    },
    {
        label: "Location",
        value: transaction.location?.trim() || "Not set",
    },
];

export const hasExtraDetails = (transaction: Transaction): boolean =>
    Boolean(
        transaction.paymentMode?.trim() ||
            transaction.referenceId?.trim() ||
            transaction.location?.trim() ||
            (transaction.tags && transaction.tags.length > 0) ||
            transaction.notes?.trim() ||
            transaction.receiptDataUrl
    );
