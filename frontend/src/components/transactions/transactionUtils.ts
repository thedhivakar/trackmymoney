import {
    Briefcase,
    Bus,
    Clapperboard,
    GraduationCap,
    HeartPulse,
    ShoppingBag,
    ShoppingCart,
    UtensilsCrossed,
    Wallet,
    Zap,
    type LucideIcon,
} from "lucide-react";
import { themeQuartz } from "ag-grid-community";
import type { Transaction, TransactionCategory } from "../../types/finance";

export type RawTransaction = Transaction & {
    _id?: string;
    id?: string;
};

export const ALL_CATEGORIES: TransactionCategory[] = [
    "Health",
    "Freelance",
    "Food & Dining",
    "Learning",
    "Travel",
    "Entertainment",
    "Groceries",
    "Bills & Utilities",
    "Income",
    "Shopping",
];

const GRAY_BADGE_CLASS =
    "bg-[#F5F2EB] text-[#57534E] border-[#E7E2D8]";

export interface CategoryMeta {
    icon: LucideIcon;
    badge: string;
    iconBox: string;
}

export const CATEGORY_META: Record<TransactionCategory, CategoryMeta> = {
    Health: {
        icon: HeartPulse,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Freelance: {
        icon: Briefcase,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    "Food & Dining": {
        icon: UtensilsCrossed,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Learning: {
        icon: GraduationCap,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Travel: {
        icon: Bus,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Entertainment: {
        icon: Clapperboard,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Groceries: {
        icon: ShoppingCart,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    "Bills & Utilities": {
        icon: Zap,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Income: {
        icon: Wallet,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
    Shopping: {
        icon: ShoppingBag,
        badge: GRAY_BADGE_CLASS,
        iconBox: "bg-[#F5F2EB] text-[#57534E]",
    },
};

export const lightGridTheme = themeQuartz.withParams({
    fontFamily:
        '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: 13,
    headerFontSize: 11.5,
    headerFontWeight: 600,
    headerTextColor: "#736E5E",
    textColor: "#1C1917",
    backgroundColor: "#FFFFFF",
    headerBackgroundColor: "#FCFBF7",
    rowHoverColor: "#FAF7F0",
    selectedRowBackgroundColor: "#FDF3D7",
    borderColor: "#F4F1EA",
    accentColor: "#9A6B0A",
    wrapperBorderRadius: 0,
    cellHorizontalPadding: 14,
    rowHeight: 64,
    headerHeight: 46,
});

export const HEADER_BASE_CLASS =
    "uppercase tracking-[0.06em] text-[11.5px] font-semibold text-[#736E5E]";

export const formatINR = (value: number): string =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
        Math.abs(value)
    );

export const formatSpacedINR = (amount: number): string =>
    `₹ ${formatINR(amount)}`;

export const formatMonthKey = (dateObj: Date): string =>
    new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" })
        .format(dateObj)
        .replace(" ", ", ");

export const getCurrentMonthLabel = (): string => formatMonthKey(new Date());

const pad2 = (n: number): string => String(n).padStart(2, "0");

export const toDateInputValue = (now: Date = new Date()): string =>
    `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;

export const toTimeInputValue = (now: Date = new Date()): string =>
    `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

export const parseDateToLocalDate = (dateStr?: string): Date | null => {
    const trimmed = dateStr?.trim();
    if (!trimmed) return null;

    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
        const y = Number(isoMatch[1]);
        const m = Number(isoMatch[2]) - 1;
        const d = Number(isoMatch[3]);
        const dt = new Date(y, m, d);
        if (!Number.isNaN(dt.getTime())) return dt;
    }

    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) {
        return new Date(parsed);
    }

    return null;
};

export const formatDisplayDate = (dateStr?: string): string => {
    const dt = parseDateToLocalDate(dateStr);
    if (dt) {
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(dt);
    }
    return dateStr?.trim() || formatDisplayDate(toDateInputValue());
};

export const formatDisplayTime = (timeStr?: string): string => {
    const trimmed = timeStr?.trim();
    if (!trimmed) {
        return new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        }).format(new Date());
    }

    const timeMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
    if (timeMatch) {
        const hours = Number(timeMatch[1]);
        const minutes = Number(timeMatch[2]);
        const seconds = Number(timeMatch[3] ?? 0);
        if (
            hours >= 0 &&
            hours < 24 &&
            minutes >= 0 &&
            minutes < 60 &&
            seconds >= 0 &&
            seconds < 60
        ) {
            const dt = new Date();
            dt.setHours(hours, minutes, seconds, 0);
            return new Intl.DateTimeFormat("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
            }).format(dt);
        }
    }

    return trimmed;
};

export const toTimeInputFromDisplay = (timeStr?: string): string => {
    const trimmed = timeStr?.trim();
    if (!trimmed) return toTimeInputValue();

    const timeMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
    if (timeMatch) {
        return `${pad2(Number(timeMatch[1]))}:${pad2(Number(timeMatch[2]))}:${pad2(Number(timeMatch[3] ?? 0))}`;
    }

    const amPmMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i.exec(trimmed);
    if (amPmMatch) {
        let hours = Number(amPmMatch[1]) % 12;
        const minutes = Number(amPmMatch[2]);
        const seconds = Number(amPmMatch[3] ?? 0);
        if (amPmMatch[4].toUpperCase() === "PM") {
            hours += 12;
        }
        return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    }

    return toTimeInputValue();
};

export const parseMonthYearTimestamp = (monthLabel: string): number => {
    const parsed = Date.parse(`1 ${monthLabel}`);
    return Number.isNaN(parsed) ? 0 : parsed;
};

export const deriveMonthFromDate = (
    dateStr?: string,
    fallbackMonth?: string
): string => {
    const trimmed = dateStr?.trim();
    if (trimmed) {
        const dt = parseDateToLocalDate(trimmed);
        if (dt) {
            return formatMonthKey(dt);
        }
        const yearMatch = trimmed.match(/\b(19|20)\d{2}\b/);
        if (yearMatch) {
            const baseMonth =
                fallbackMonth && !/\b(19|20)\d{2}\b/.test(fallbackMonth)
                    ? fallbackMonth
                    : fallbackMonth
                        ?.replace(/\b(19|20)\d{2}\b/, "")
                        .replace(/[,\s]+$/, "") || "January";
            return `${baseMonth}, ${yearMatch[0]}`;
        }
    }
    return fallbackMonth?.trim() || getCurrentMonthLabel();
};

export const normalizeTransaction = (raw: RawTransaction): Transaction => ({
    ...raw,
    id: String(raw.id ?? raw._id ?? ""),
    month: deriveMonthFromDate(raw.date, raw.month),
});

/**
 * Heuristic guess that a transaction repeats monthly (salary, rent, bills).
 * Backends that add an explicit flag should be preferred when available.
 */
export const isRecurringTransaction = (tx: Transaction): boolean => {
    if (tx.type === "transaction") return false;

    const hint = `${tx.title} ${tx.subtitle} ${tx.notes ?? ""} ${(
        tx.tags ?? []
    ).join(" ")}`.toLowerCase();

    if (
        /(salary|rent|bill|emi|subscription|insurance|recharge|recurring|monthly|weekly|quarterly|annual)/.test(
            hint
        )
    ) {
        return true;
    }

    return (
        tx.category === "Bills & Utilities" ||
        tx.category === "Income" ||
        tx.category === "Freelance"
    );
};

export const toTransactionInput = (
    transaction: Transaction
): Omit<Transaction, "id"> => {
    const { id, ...rest } = transaction;
    void id;
    return rest;
};

const escapeCsvValue = (value: unknown): string => {
    const text = value == null ? "" : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Downloads the given transactions as a CSV file.
 * Returns the number of rows exported.
 */
export const exportTransactionsToCsv = (
    transactions: Transaction[],
    filename = "transactions.csv"
): number => {
    if (transactions.length === 0) return 0;

    const headers = [
        "Date",
        "Time",
        "Title",
        "Subtitle",
        "Category",
        "Account",
        "To Account",
        "Type",
        "Amount",
        "Payment Mode",
        "Reference ID",
        "Location",
        "Tags",
        "Notes",
    ];

    const rows = transactions.map((tx) => [
        tx.date,
        tx.time,
        tx.title,
        tx.subtitle,
        tx.category,
        tx.account,
        tx.toAccount ?? "",
        tx.type,
        tx.amount,
        tx.paymentMode ?? "",
        tx.referenceId ?? "",
        tx.location ?? "",
        (tx.tags ?? []).join("; "),
        tx.notes ?? "",
    ]);

    const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsvValue).join(","))
        .join("\n");

    const blob = new Blob([`\uFEFF${csv}`], {
        type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return transactions.length;
};
