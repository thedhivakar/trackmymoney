import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { cleanLegacySeedForUser } from "./legacySeedCleanup.js";

const REFERENCE_PREFIX = "demo-seed-";

const pad2 = (value) => String(value).padStart(2, "0");
const toISODate = (date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const addDays = (date, days) => {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    next.setDate(next.getDate() + days);
    return next;
};

// Deterministic pseudo-random amount variation so charts show realistic trends
// while staying stable on every re-seed.
const jitter = (seed, min, max) => {
    const raw = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    const fraction = raw - Math.floor(raw);
    return Math.round((min + fraction * (max - min)) / 10) * 10;
};

const ACCOUNTS = {
    bank: "HDFC Savings",
    wallet: "UPI Wallet",
    cash: "Cash",
    investment: "SIP Investments",
    credit: "ICICI Credit Card",
};

export function buildDemoSnapshot(year, now = new Date()) {
    const due = (days) => toISODate(addDays(now, days));

    return {
        accounts: [
            {
                id: "demo-account-hdfc",
                name: ACCOUNTS.bank,
                type: "bank",
                institution: "HDFC Bank",
                openingBalance: 185000,
            },
            {
                id: "demo-account-upi",
                name: ACCOUNTS.wallet,
                type: "wallet",
                institution: "PhonePe",
                openingBalance: 12500,
            },
            {
                id: "demo-account-cash",
                name: ACCOUNTS.cash,
                type: "cash",
                institution: "",
                openingBalance: 4500,
            },
            {
                id: "demo-account-sip",
                name: ACCOUNTS.investment,
                type: "investment",
                institution: "Zerodha",
                openingBalance: 240000,
            },
            {
                id: "demo-account-credit",
                name: ACCOUNTS.credit,
                type: "credit",
                institution: "ICICI Bank",
                openingBalance: -8200,
            },
        ],
        budgets: [
            { id: "demo-budget-bills", category: "Bills & Utilities", limit: 30000 },
            { id: "demo-budget-groceries", category: "Groceries", limit: 8000 },
            { id: "demo-budget-food", category: "Food & Dining", limit: 7000 },
            { id: "demo-budget-shopping", category: "Shopping", limit: 12000 },
            { id: "demo-budget-health", category: "Health", limit: 6000 },
            { id: "demo-budget-travel", category: "Travel", limit: 5000 },
            { id: "demo-budget-entertainment", category: "Entertainment", limit: 3500 },
            { id: "demo-budget-learning", category: "Learning", limit: 4500 },
        ],
        goals: [
            {
                id: "demo-goal-emergency",
                title: "Emergency Fund",
                targetAmount: 200000,
                savedAmount: 142500,
                icon: "shield",
            },
            {
                id: "demo-goal-goa",
                title: "Goa Trip",
                targetAmount: 75000,
                savedAmount: 75000,
                icon: "plane",
            },
            {
                id: "demo-goal-laptop",
                title: "MacBook Pro",
                targetAmount: 160000,
                savedAmount: 92500,
                icon: "laptop",
            },
            {
                id: "demo-goal-home",
                title: "Home Down Payment",
                targetAmount: 500000,
                savedAmount: 210000,
                icon: "home",
            },
            {
                id: "demo-goal-certification",
                title: "Professional Certification",
                targetAmount: 45000,
                savedAmount: 12000,
                icon: "graduation",
            },
        ],
        bills: [
            {
                id: "demo-bill-rent",
                title: "House rent",
                amount: 18000,
                category: "Bills & Utilities",
                account: ACCOUNTS.bank,
                frequency: "monthly",
                nextDue: due(-3),
                kind: "bill",
                notes: "Monthly apartment rent",
                source: "manual",
            },
            {
                id: "demo-bill-electricity",
                title: "Electricity bill",
                amount: 2200,
                category: "Bills & Utilities",
                account: ACCOUNTS.wallet,
                frequency: "monthly",
                nextDue: due(2),
                kind: "bill",
                notes: "BESCOM",
                source: "manual",
            },
            {
                id: "demo-bill-broadband",
                title: "Broadband",
                amount: 999,
                category: "Bills & Utilities",
                account: ACCOUNTS.bank,
                frequency: "monthly",
                nextDue: due(5),
                kind: "bill",
                notes: "Fiber plan",
                source: "manual",
            },
            {
                id: "demo-bill-netflix",
                title: "Netflix",
                amount: 649,
                category: "Entertainment",
                account: ACCOUNTS.wallet,
                frequency: "monthly",
                nextDue: due(8),
                kind: "subscription",
                notes: "Premium plan",
                source: "manual",
            },
            {
                id: "demo-bill-spotify",
                title: "Spotify Premium",
                amount: 119,
                category: "Entertainment",
                account: ACCOUNTS.wallet,
                frequency: "monthly",
                nextDue: due(12),
                kind: "subscription",
                source: "manual",
            },
            {
                id: "demo-bill-gym",
                title: "Gym membership",
                amount: 2200,
                category: "Health",
                account: ACCOUNTS.bank,
                frequency: "monthly",
                nextDue: due(15),
                kind: "subscription",
                source: "manual",
            },
            {
                id: "demo-bill-insurance",
                title: "Health insurance",
                amount: 1450,
                category: "Health",
                account: ACCOUNTS.bank,
                frequency: "quarterly",
                nextDue: due(22),
                kind: "bill",
                source: "manual",
            },
        ],
        loans: [
            {
                id: "demo-loan-education",
                name: "Education loan",
                principal: 320000,
                emi: 5400,
                months: 72,
                startDate: `${year - 2}-06-01`,
            },
            {
                id: "demo-loan-two-wheeler",
                name: "Two-wheeler loan",
                principal: 95000,
                emi: 3200,
                months: 36,
                startDate: `${year - 1}-03-10`,
            },
        ],
    };
}

export function buildDemoTransactions(userId, year) {
    const rows = [];
    const referenceId = `${REFERENCE_PREFIX}${year}`;

    const add = (month, day, title, subtitle, category, account, amount, type, extras = {}) => {
        const date = `${year}-${pad2(month + 1)}-${pad2(day)}`;
        const monthLabel = new Intl.DateTimeFormat("en-US", {
            month: "long",
            year: "numeric",
        }).format(new Date(year, month, 1));

        rows.push({
            userId,
            date,
            time: "10:30",
            month: monthLabel,
            title,
            subtitle,
            category,
            account,
            toAccount: extras.toAccount ?? "",
            amount: type === "expense" ? -Math.abs(amount) : Math.abs(amount),
            type,
            referenceId,
            notes: extras.notes ?? "",
            paymentMode: extras.paymentMode ?? "UPI",
            location: "",
            tags: extras.tags ?? [],
        });
    };

    for (let month = 0; month < 12; month += 1) {
        const seed = year * 100 + month;
        const seasonal = month >= 9 ? 1.25 : month === 3 || month === 10 ? 1.15 : 1;

        // Income
        add(month, 1, "Salary credit", "Monthly salary", "Income", ACCOUNTS.bank,
            88000 + month * 900 + jitter(seed + 1, -1500, 2500), "income",
            { paymentMode: "Bank transfer" });
        if ([0, 1, 3, 4, 6, 7, 9, 10].includes(month)) {
            add(month, 6, "Freelance project", "UI redesign & prototyping", "Freelance",
                ACCOUNTS.bank, jitter(seed + 2, 12000, 24000), "income",
                { paymentMode: "Bank transfer" });
        }
        if (month === 2) {
            add(month, 21, "Annual bonus", "Performance payout", "Income", ACCOUNTS.bank,
                35000, "income", { paymentMode: "Bank transfer" });
        }
        if (month === 5) {
            add(month, 19, "Dividend payout", "Index fund distribution", "Income",
                ACCOUNTS.investment, 4200, "income", { paymentMode: "Bank transfer" });
        }
        if (month === 8) {
            add(month, 27, "Cashback reward", "Credit card cashback", "Income",
                ACCOUNTS.credit, 1850, "income");
        }

        // Housing & utilities
        add(month, 2, "House rent", "Monthly rent", "Bills & Utilities", ACCOUNTS.bank,
            18000, "expense", { paymentMode: "Bank transfer" });
        add(month, 5, "Electricity bill", "BESCOM", "Bills & Utilities", ACCOUNTS.wallet,
            jitter(seed + 3, 1750, 2650), "expense");
        add(month, 9, "Broadband bill", "Fiber plan", "Bills & Utilities", ACCOUNTS.bank,
            999, "expense");
        add(month, 11, "Mobile bill", "Postpaid plan", "Bills & Utilities", ACCOUNTS.wallet,
            jitter(seed + 4, 599, 799), "expense");

        // Groceries
        add(month, 4, "BigBasket groceries", "Weekly groceries", "Groceries", ACCOUNTS.wallet,
            jitter(seed + 5, 2800, 4200), "expense", { paymentMode: "UPI" });
        add(month, 18, "Fresh vegetables", "Local market", "Groceries", ACCOUNTS.cash,
            jitter(seed + 6, 750, 1250), "expense", { paymentMode: "Cash" });

        // Food & dining
        add(month, 6, "Swiggy dinner", "Food delivery", "Food & Dining", ACCOUNTS.wallet,
            jitter(seed + 7, 520, 980), "expense");
        add(month, 14, "Lunch with team", "Office lunch", "Food & Dining", ACCOUNTS.wallet,
            jitter(seed + 8, 950, 1650), "expense");
        add(month, 22, "Cafe coffee", "Weekend catch-up", "Food & Dining", ACCOUNTS.cash,
            jitter(seed + 9, 320, 620), "expense", { paymentMode: "Cash" });

        // Travel
        add(month, 8, "Metro card recharge", "Commute", "Travel", ACCOUNTS.wallet,
            jitter(seed + 10, 700, 950), "expense");
        add(month, 20, "Uber rides", "City travel", "Travel", ACCOUNTS.wallet,
            jitter(seed + 11, 620, 1100), "expense");
        if ([1, 4, 10].includes(month)) {
            add(month, 26, "Weekend getaway", "Train & stay", "Travel", ACCOUNTS.credit,
                jitter(seed + 12, 4500, 8500), "expense", { paymentMode: "Card" });
        }

        // Entertainment
        add(month, 12, "Netflix subscription", "Entertainment", "Entertainment",
            ACCOUNTS.wallet, 649, "expense");
        add(month, 23, "Movie tickets", "Weekend outing", "Entertainment", ACCOUNTS.wallet,
            jitter(seed + 13, 800, 1400), "expense");

        // Health
        add(month, 13, "Pharmacy", "Medicines", "Health", ACCOUNTS.wallet,
            jitter(seed + 14, 850, 1750), "expense");
        add(month, 25, "Gym membership", "Monthly plan", "Health", ACCOUNTS.bank,
            2200, "expense");
        if ([2, 5, 8, 11].includes(month)) {
            add(month, 24, "Health insurance premium", "Quarterly", "Health",
                ACCOUNTS.bank, 1450, "expense", { paymentMode: "Bank transfer" });
        }

        // Learning & shopping
        if ([1, 4, 7, 10].includes(month)) {
            add(month, 16, "Online course", "Skill upgrade", "Learning", ACCOUNTS.bank,
                jitter(seed + 15, 2499, 3999), "expense", { paymentMode: "Card" });
        }
        add(month, 17, "Amazon shopping", "Home essentials", "Shopping", ACCOUNTS.credit,
            Math.round((jitter(seed + 16, 2200, 5200) * seasonal) / 10) * 10,
            "expense", { paymentMode: "Card" });
        if ([9, 10].includes(month)) {
            add(month, 27, "Festive shopping", "Gifts & decor", "Shopping",
                ACCOUNTS.credit, jitter(seed + 17, 6500, 9500), "expense",
                { paymentMode: "Card" });
        }

        // Loan EMIs (detected by Loans & EMI page)
        add(month, 10, "Education loan EMI", "Monthly installment", "Bills & Utilities",
            ACCOUNTS.bank, 5400, "expense",
            { paymentMode: "Bank transfer", notes: "Education loan repayment", tags: ["loan", "emi"] });
        add(month, 21, "Two-wheeler loan EMI", "Monthly installment", "Bills & Utilities",
            ACCOUNTS.bank, 3200, "expense",
            { paymentMode: "Bank transfer", notes: "Two-wheeler loan repayment", tags: ["loan", "emi"] });

        // Internal transfer
        add(month, 15, "SIP investment", "Index fund SIP", "Income", ACCOUNTS.bank,
            10000, "transaction",
            { toAccount: ACCOUNTS.investment, paymentMode: "Bank transfer" });
    }

    return rows;
}

/**
 * Replaces previously generated demo data for a member with a fresh,
 * full-year dataset across every page. User-created rows are left intact.
 */
export async function seedDemoDataForUser(user, year = new Date().getFullYear()) {
    if (!user || user.role !== "user") {
        throw new Error("Demo data can only be seeded for a member account.");
    }

    let currentUser = await cleanLegacySeedForUser(user);

    // Remove any earlier rows created by this seeder.
    await Transaction.deleteMany({
        userId: currentUser._id,
        referenceId: { $regex: `^${REFERENCE_PREFIX}` },
    });

    const transactions = buildDemoTransactions(currentUser._id, year);
    if (transactions.length) {
        await Transaction.insertMany(transactions, { ordered: false });
    }

    const snapshot = buildDemoSnapshot(year);
    currentUser.financeSnapshot = snapshot;
    currentUser.profileDate = `${year}-01-01`;
    currentUser.demoSeedVersion = `${REFERENCE_PREFIX}${year}-${Date.now()}`;
    currentUser.demoSeeded = false;
    await currentUser.save();

    return {
        userId: currentUser._id.toString(),
        year,
        transactionCount: transactions.length,
        snapshot,
        demoSeedVersion: currentUser.demoSeedVersion,
    };
}
