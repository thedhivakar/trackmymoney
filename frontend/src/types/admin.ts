import type { UserRole } from "./finance";

export interface AdminTotals {
    totalUsers: number;
    adminUsers: number;
    regularUsers: number;
    newUsersToday: number;
    newUsers7d: number;
    newUsers30d: number;
    activeToday: number;
    active7d: number;
    active30d: number;
    totalTransactions: number;
    transactionsToday: number;
    transactions7d: number;
    transactions30d: number;
    totalIncome: number;
    totalExpense: number;
    totalTrackedVolume: number;
    usersWithTransactions: number;
    whatsappLinked: number;
    averageTransactionsPerActiveUser: number;
    activeRate: number;
    averageTrackedPerUser: number;
}

export interface AdminTrendPoint {
    date: string;
    label: string;
    users: number;
    transactions: number;
    amount: number;
}

export interface AdminUserSummary {
    id: string;
    name: string;
    username: string;
    role: UserRole;
    avatarUrl: string | null;
    joinedAt: string | null;
    lastLoginAt: string | null;
    whatsappLinked: boolean;
    transactionCount: number;
    totalIncome: number;
    totalExpense: number;
    trackedVolume: number;
    lastTransactionAt: string | null;
}

export interface AdminOverview {
    generatedAt: string;
    totals: AdminTotals;
    trend: AdminTrendPoint[];
    users: AdminUserSummary[];
}
