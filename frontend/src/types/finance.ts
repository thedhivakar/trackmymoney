/**
 * "transaction" represents a transfer between the user's own accounts.
 * It is tracked for history but excluded from income / expense totals.
 */
export type TransactionType = "income" | "expense" | "transaction";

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

export type UserRole = "user" | "admin";

export type NavSectionId =
    | "overview"
    | "dashboard"
    | "calendar"
    | "personal"
    | "transactions"
    | "budgets"
    | "bills"
    | "goals"
    | "accounts"
    | "loans"
    | "reports"
    | "settings"
    | "admin"
    | "admin-users"
    | "admin-activity"
    | "admin-settings";

export interface AuthUser {
    id?: string;
    name?: string;
    username: string;
    password?: string;
    role?: UserRole;
    avatarUrl?: string | null;
    profileDate?: string;
    lastLoginAt?: string | Date | null;
    createdAt?: string | Date | null;
    demoSeedVersion?: string;
    financeSnapshot?: {
        budgets?: unknown[];
        accounts?: unknown[];
        goals?: unknown[];
        bills?: unknown[];
        loans?: unknown[];
    };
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
    toAccount?: string;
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