export type TransactionType = "income" | "expense";

export type TransactionCategory =
    | "Health"
    | "Freelance"
    | "Food & Dining"
    | "Learning"
    | "Travel"
    | "Entertainment"
    | "Groceries"
    | "Bills & Utilities"
    | "Income"
    | "Shopping";

export type NavSectionId =
    | "overview"
    | "transactions"
    | "budgets"
    | "goals"
    | "accounts"
    | "reports"
    | "settings";

export interface AuthUser {
    id?: string;
    name?: string;
    username: string;
    password?: string;
    avatarUrl?: string | null;
    profileDate?: string;
    lastLoginAt?: string | Date | null;
}

export interface ProfilePreferences {
    name?: string;
    username?: string;
    password?: string;
    avatarUrl?: string | null;
}

export interface Transaction {
    id: string;
    date: string;
    time: string;
    month: string;
    title: string;
    subtitle: string;
    category: TransactionCategory;
    account: string;
    amount: number;
    type: TransactionType;
    referenceId?: string;
    notes?: string;
    paymentMode?: string;
    location?: string;
    tags?: string[];
    receiptName?: string;
    receiptDataUrl?: string;
}