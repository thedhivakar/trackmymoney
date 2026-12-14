import express from "express";
import { User } from "../models/User.js";
import { Transaction } from "../models/Transaction.js";

const router = express.Router();

const TREND_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(daysAgo = 0) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - daysAgo);
    return date;
}

function pad2(value) {
    return String(value).padStart(2, "0");
}

function localDayKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
        date.getDate()
    )}`;
}

// Mongo understands timezones as "+05:30", which keeps day buckets aligned
// with the server's local calendar.
function timezoneOffsetString() {
    const offsetMinutes = -new Date().getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const absolute = Math.abs(offsetMinutes);
    return `${sign}${pad2(Math.floor(absolute / 60))}:${pad2(absolute % 60)}`;
}

function isWithin(dateValue, since) {
    if (!dateValue) return false;
    const date = new Date(dateValue);
    return !Number.isNaN(date.getTime()) && date >= since;
}

function toIsoOrNull(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function buildTrend(signupRows, transactionRows) {
    const signupMap = new Map(
        signupRows.map((row) => [row._id, row.count ?? 0])
    );
    const transactionMap = new Map(
        transactionRows.map((row) => [
            row._id,
            { count: row.count ?? 0, amount: row.amount ?? 0 },
        ])
    );

    const days = [];
    for (let index = TREND_DAYS - 1; index >= 0; index -= 1) {
        const date = startOfDay(index);
        const key = localDayKey(date);
        const transactions = transactionMap.get(key);

        days.push({
            date: key,
            label: date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            }),
            users: signupMap.get(key) ?? 0,
            transactions: transactions?.count ?? 0,
            amount: transactions?.amount ?? 0,
        });
    }

    return days;
}

// GET /api/admin/overview
router.get("/overview", async (_req, res, next) => {
    try {
        const today = startOfDay(0);
        const weekAgo = startOfDay(6);
        const monthAgo = startOfDay(29);
        const trendStart = startOfDay(TREND_DAYS - 1);
        const timezone = timezoneOffsetString();

        const [
            users,
            perUserStats,
            transactionsToday,
            transactions7d,
            transactions30d,
            signupRows,
            transactionRows,
        ] = await Promise.all([
            User.find({})
                .select(
                    "name username role avatarUrl profileDate lastLoginAt whatsappNumber createdAt"
                )
                .sort({ createdAt: -1 })
                .lean(),
            Transaction.aggregate([
                {
                    $group: {
                        _id: "$userId",
                        transactionCount: { $sum: 1 },
                        totalIncome: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$type", "income"] },
                                    "$amount",
                                    0,
                                ],
                            },
                        },
                        totalExpense: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$type", "expense"] },
                                    { $abs: "$amount" },
                                    0,
                                ],
                            },
                        },
                        trackedVolume: { $sum: { $abs: "$amount" } },
                        lastTransactionAt: { $max: "$createdAt" },
                    },
                },
            ]),
            Transaction.countDocuments({ createdAt: { $gte: today } }),
            Transaction.countDocuments({ createdAt: { $gte: weekAgo } }),
            Transaction.countDocuments({ createdAt: { $gte: monthAgo } }),
            User.aggregate([
                { $match: { createdAt: { $gte: trendStart } } },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$createdAt",
                                timezone,
                            },
                        },
                        count: { $sum: 1 },
                    },
                },
            ]),
            Transaction.aggregate([
                { $match: { createdAt: { $gte: trendStart } } },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$createdAt",
                                timezone,
                            },
                        },
                        count: { $sum: 1 },
                        amount: { $sum: { $abs: "$amount" } },
                    },
                },
            ]),
        ]);

        const statsByUser = new Map(
            perUserStats.map((stats) => [stats._id.toString(), stats])
        );

        const userSummaries = users.map((user) => {
            const stats = statsByUser.get(user._id.toString());
            const joinedAt =
                user.createdAt ||
                (user.profileDate ? new Date(user.profileDate) : null);

            return {
                id: user._id.toString(),
                name: user.name,
                username: user.username,
                role: user.role === "admin" ? "admin" : "user",
                avatarUrl: user.avatarUrl || null,
                joinedAt: toIsoOrNull(joinedAt),
                lastLoginAt: toIsoOrNull(user.lastLoginAt),
                whatsappLinked: Boolean(user.whatsappNumber),
                transactionCount: stats?.transactionCount ?? 0,
                totalIncome: stats?.totalIncome ?? 0,
                totalExpense: stats?.totalExpense ?? 0,
                trackedVolume: stats?.trackedVolume ?? 0,
                lastTransactionAt: toIsoOrNull(stats?.lastTransactionAt),
            };
        });

        const totalUsers = userSummaries.length;
        const adminUsers = userSummaries.filter(
            (user) => user.role === "admin"
        ).length;
        const activeToday = userSummaries.filter((user) =>
            isWithin(user.lastLoginAt, today)
        ).length;
        const active7d = userSummaries.filter((user) =>
            isWithin(user.lastLoginAt, weekAgo)
        ).length;
        const active30d = userSummaries.filter((user) =>
            isWithin(user.lastLoginAt, monthAgo)
        ).length;
        const newUsersToday = userSummaries.filter((user) =>
            isWithin(user.joinedAt, today)
        ).length;
        const newUsers7d = userSummaries.filter((user) =>
            isWithin(user.joinedAt, weekAgo)
        ).length;
        const newUsers30d = userSummaries.filter((user) =>
            isWithin(user.joinedAt, monthAgo)
        ).length;
        const usersWithTransactions = userSummaries.filter(
            (user) => user.transactionCount > 0
        ).length;
        const whatsappLinked = userSummaries.filter(
            (user) => user.whatsappLinked
        ).length;

        const totalTransactions = userSummaries.reduce(
            (sum, user) => sum + user.transactionCount,
            0
        );
        const totalIncome = userSummaries.reduce(
            (sum, user) => sum + user.totalIncome,
            0
        );
        const totalExpense = userSummaries.reduce(
            (sum, user) => sum + user.totalExpense,
            0
        );
        const totalTrackedVolume = userSummaries.reduce(
            (sum, user) => sum + user.trackedVolume,
            0
        );

        return res.json({
            generatedAt: new Date().toISOString(),
            totals: {
                totalUsers,
                adminUsers,
                regularUsers: totalUsers - adminUsers,
                newUsersToday,
                newUsers7d,
                newUsers30d,
                activeToday,
                active7d,
                active30d,
                totalTransactions,
                transactionsToday,
                transactions7d,
                transactions30d,
                totalIncome,
                totalExpense,
                totalTrackedVolume,
                usersWithTransactions,
                whatsappLinked,
                averageTransactionsPerActiveUser:
                    usersWithTransactions > 0
                        ? Math.round(totalTransactions / usersWithTransactions)
                        : 0,
                activeRate:
                    totalUsers > 0
                        ? Math.round((active7d / totalUsers) * 100)
                        : 0,
                averageTrackedPerUser:
                    usersWithTransactions > 0
                        ? Math.round(totalTrackedVolume / usersWithTransactions)
                        : 0,
            },
            trend: buildTrend(signupRows, transactionRows),
            users: userSummaries,
            windowMs: TREND_DAYS * DAY_MS,
        });
    } catch (err) {
        next(err);
    }
});

export default router;
