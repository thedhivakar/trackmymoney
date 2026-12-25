import {
    Banknote,
    CreditCard,
    Landmark,
    Smartphone,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";
import type { Transaction } from "../../types/finance";
import {
    formatSpacedINR,
    parseDateToLocalDate,
} from "../transactions/transactionUtils";

export type AccountType =
    | "bank"
    | "cash"
    | "wallet"
    | "credit"
    | "investment";

export interface StoredAccount {
    id: string;
    name: string;
    type: AccountType;
    institution?: string;
    openingBalance: number;
}

export interface AccountDraft {
    name: string;
    type: AccountType;
    institution?: string;
    openingBalance: number;
}

export interface AccountSummary extends StoredAccount {
    transactionCount: number;
    totalIn: number;
    totalOut: number;
    balance: number;
    lastActivity: string | null;
    manual: boolean;
}

export interface AccountTotals {
    netWorth: number;
    totalIn: number;
    totalOut: number;
    accountCount: number;
}

export interface AccountTypeSummary {
    type: AccountType;
    count: number;
    balance: number;
}

export interface AccountTypeMeta {
    label: string;
    icon: LucideIcon;
    badge: string;
    iconBox: string;
    bar: string;
}

export const DEFAULT_ACCOUNTS_STORAGE_KEY = "tmm_accounts_v1";

export const ACCOUNT_TYPES: AccountType[] = [
    "bank",
    "cash",
    "wallet",
    "credit",
    "investment",
];

export const ACCOUNT_TYPE_META: Record<AccountType, AccountTypeMeta> = {
    bank: {
        label: "Bank",
        icon: Landmark,
        badge: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
        iconBox: "bg-[#E8EEF9] text-[#2F5AA8]",
        bar: "bg-[#2F5AA8]",
    },
    cash: {
        label: "Cash",
        icon: Banknote,
        badge: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
        iconBox: "bg-[#E4F1EA] text-[#0B4F3A]",
        bar: "bg-[#0B4F3A]",
    },
    wallet: {
        label: "Wallet / UPI",
        icon: Smartphone,
        badge: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
        iconBox: "bg-[#FDF3D7] text-[#9A6B0A]",
        bar: "bg-[#C08A0B]",
    },
    credit: {
        label: "Credit Card",
        icon: CreditCard,
        badge: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
        iconBox: "bg-[#FBEAE8] text-[#A3201A]",
        bar: "bg-[#A3201A]",
    },
    investment: {
        label: "Investment",
        icon: TrendingUp,
        badge: "border-[#E7E2D8] bg-[#F5F2EB] text-[#57534E]",
        iconBox: "bg-[#F0EAFB] text-[#6B46C1]",
        bar: "bg-[#6B46C1]",
    },
};

export const ACCOUNT_INPUT_CLASSES =
    "h-9 rounded-xl border border-[#EAE5DA] bg-[#FCFBF7] px-3 text-xs text-stone-800 placeholder:text-[#78716C] focus:border-[#9A6B0A] focus:outline-none";

export { formatSpacedINR };

export const formatAmount = (amount: number): string =>
    formatSpacedINR(amount).replace("₹", "").trim();

export const normalizeAccountName = (name: string): string =>
    name.trim().toLowerCase().replace(/\s+/g, " ");

export const makeAccountId = (name: string): string => {
    const slug = normalizeAccountName(name)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return `acc-${slug || "account"}`;
};

export const inferAccountType = (name: string): AccountType => {
    const value = name.toLowerCase();
    if (/credit|card|visa|mastercard/.test(value)) return "credit";
    if (/cash|hand/.test(value)) return "cash";
    if (/wallet|upi|paytm|phonepe|gpay|google pay/.test(value)) return "wallet";
    if (/invest|mutual|stock|equity|sip|nps|ppf/.test(value)) return "investment";
    return "bank";
};

const isAccountType = (value: unknown): value is AccountType =>
    typeof value === "string" &&
    ACCOUNT_TYPES.includes(value as AccountType);

export const loadStoredAccounts = (storageKey: string): StoredAccount[] => {
    const seededAccountIds = new Set([
        "account-hdfc-savings",
        "account-upi-wallet",
        "account-cash",
        "account-sip",
    ]);
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return [];

        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];

        return parsed
            .map((item): StoredAccount | null => {
                if (!item || typeof item !== "object") return null;
                const record = item as Record<string, unknown>;
                if (
                    typeof record.id === "string" &&
                    seededAccountIds.has(record.id)
                ) {
                    return null;
                }
                const name =
                    typeof record.name === "string" ? record.name.trim() : "";
                if (!name) return null;

                const openingBalance = Number(record.openingBalance);
                return {
                    id:
                        typeof record.id === "string" && record.id
                            ? record.id
                            : makeAccountId(name),
                    name,
                    type: isAccountType(record.type)
                        ? record.type
                        : inferAccountType(name),
                    institution:
                        typeof record.institution === "string" &&
                        record.institution.trim()
                            ? record.institution.trim()
                            : undefined,
                    openingBalance: Number.isFinite(openingBalance)
                        ? Math.round(openingBalance)
                        : 0,
                } satisfies StoredAccount;
            })
            .filter((item): item is StoredAccount => item !== null);
    } catch {
        return [];
    }
};

/**
 * Persists account metadata and returns a human-readable error, if any.
 */
export const persistStoredAccounts = (
    storageKey: string,
    accounts: StoredAccount[]
): string | null => {
    try {
        localStorage.setItem(storageKey, JSON.stringify(accounts));
        window.dispatchEvent(new Event("tmm:finance-storage"));
        return null;
    } catch {
        return "Your browser storage is full or unavailable.";
    }
};

interface TransactionAggregate {
    displayName: string;
    totalIn: number;
    totalOut: number;
    transferIn: number;
    transferOut: number;
    count: number;
    lastActivity: string | null;
    lastTimestamp: number;
}

const getTimestamp = (dateStr: string): number =>
    parseDateToLocalDate(dateStr)?.getTime() ?? 0;

export const buildAccountSummaries = (
    storedAccounts: StoredAccount[],
    transactions: Transaction[]
): AccountSummary[] => {
    const txAggregates = new Map<string, TransactionAggregate>();

    const accumulate = (
        rawName: string | undefined,
        inAmount: number,
        outAmount: number,
        date: string,
        transferIn = 0,
        transferOut = 0
    ): void => {
        const name = rawName?.trim();
        if (!name) return;
        const key = normalizeAccountName(name);
        const existing = txAggregates.get(key);
        const timestamp = getTimestamp(date);

        txAggregates.set(key, {
            displayName: existing?.displayName ?? name,
            totalIn: (existing?.totalIn ?? 0) + inAmount,
            totalOut: (existing?.totalOut ?? 0) + outAmount,
            transferIn: (existing?.transferIn ?? 0) + transferIn,
            transferOut: (existing?.transferOut ?? 0) + transferOut,
            count: (existing?.count ?? 0) + 1,
            lastActivity:
                timestamp >= (existing?.lastTimestamp ?? 0)
                    ? date
                    : (existing?.lastActivity ?? null),
            lastTimestamp: Math.max(
                existing?.lastTimestamp ?? 0,
                timestamp
            ),
        });
    };

    for (const transaction of transactions) {
        const amount = Math.abs(transaction.amount);
        const from = transaction.account?.trim();
        if (!from) continue;

        if (transaction.type === "transaction") {
            const to = transaction.toAccount?.trim();
            if (to) {
                // Money leaves the source account and lands in the destination.
                accumulate(from, 0, 0, transaction.date, 0, amount);
                accumulate(to, 0, 0, transaction.date, amount, 0);
            } else {
                // Legacy transfer without a destination: neutral activity.
                accumulate(from, 0, 0, transaction.date);
            }
            continue;
        }

        if (transaction.amount > 0) {
            accumulate(from, amount, 0, transaction.date);
        } else if (transaction.amount < 0) {
            accumulate(from, 0, amount, transaction.date);
        } else {
            accumulate(from, 0, 0, transaction.date);
        }
    }

    const storedByKey = new Map<string, StoredAccount>();
    for (const account of storedAccounts) {
        storedByKey.set(normalizeAccountName(account.name), account);
    }

    // Only explicitly added accounts belong in the Accounts page. Transactions
    // enrich their balances without creating implicit account rows.
    const keys = new Set<string>(storedByKey.keys());

    const summaries: AccountSummary[] = [];

    for (const key of keys) {
        const stored = storedByKey.get(key);
        const aggregate = txAggregates.get(key);

        const name = stored?.name ?? aggregate?.displayName ?? key;
        const openingBalance = stored?.openingBalance ?? 0;
        const totalIn = aggregate?.totalIn ?? 0;
        const totalOut = aggregate?.totalOut ?? 0;
        const transferIn = aggregate?.transferIn ?? 0;
        const transferOut = aggregate?.transferOut ?? 0;

        summaries.push({
            id: stored?.id ?? makeAccountId(name),
            name,
            type: stored?.type ?? inferAccountType(name),
            institution: stored?.institution,
            openingBalance,
            transactionCount: aggregate?.count ?? 0,
            totalIn,
            totalOut,
            balance:
                openingBalance + totalIn - totalOut + transferIn - transferOut,
            lastActivity: aggregate?.lastActivity ?? null,
            manual: true,
        });
    }

    return summaries.sort((a, b) => {
        if (b.transactionCount !== a.transactionCount) {
            return b.transactionCount - a.transactionCount;
        }
        return a.name.localeCompare(b.name);
    });
};

export const getAccountTotals = (
    summaries: AccountSummary[]
): AccountTotals =>
    summaries.reduce<AccountTotals>(
        (totals, account) => ({
            netWorth: totals.netWorth + account.balance,
            totalIn: totals.totalIn + account.totalIn,
            totalOut: totals.totalOut + account.totalOut,
            accountCount: totals.accountCount + 1,
        }),
        { netWorth: 0, totalIn: 0, totalOut: 0, accountCount: 0 }
    );

export const getAccountTypeSummaries = (
    summaries: AccountSummary[]
): AccountTypeSummary[] => {
    const totals = new Map<AccountType, AccountTypeSummary>();

    for (const account of summaries) {
        const entry =
            totals.get(account.type) ??
            ({ type: account.type, count: 0, balance: 0 } satisfies AccountTypeSummary);
        entry.count += 1;
        entry.balance += account.balance;
        totals.set(account.type, entry);
    }

    return Array.from(totals.values()).sort(
        (a, b) => Math.abs(b.balance) - Math.abs(a.balance)
    );
};

export const formatAccountActivity = (dateStr: string | null): string => {
    if (!dateStr) return "No activity yet";
    const parsed = parseDateToLocalDate(dateStr);
    if (!parsed) return dateStr;
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(parsed);
};
