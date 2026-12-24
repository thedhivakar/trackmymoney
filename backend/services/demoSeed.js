import { Transaction } from "../models/Transaction.js";

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const monthLabel = (date) => `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
const datePart = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const DEFAULT_BUDGETS = [
    { id: "budget-food-dining", category: "Food & Dining", limit: 12000 },
    { id: "budget-groceries", category: "Groceries", limit: 8000 },
    { id: "budget-bills-utilities", category: "Bills & Utilities", limit: 7000 },
    { id: "budget-travel", category: "Travel", limit: 5000 },
    { id: "budget-shopping", category: "Shopping", limit: 6000 },
    { id: "budget-entertainment", category: "Entertainment", limit: 3000 },
    { id: "budget-health", category: "Health", limit: 4000 },
];

const DEFAULT_ACCOUNTS = [
    { id: "account-hdfc-savings", name: "HDFC Savings", type: "bank", institution: "HDFC Bank", openingBalance: 145000 },
    { id: "account-upi-wallet", name: "UPI Wallet", type: "wallet", institution: "PhonePe", openingBalance: 12000 },
    { id: "account-cash", name: "Cash", type: "cash", openingBalance: 4500 },
    { id: "account-sip", name: "SIP Investments", type: "investment", institution: "Zerodha", openingBalance: 85000 },
];

const DEFAULT_GOALS = [
    { id: "goal-emergency-fund", title: "Emergency fund", targetAmount: 200000, savedAmount: 125000 },
    { id: "goal-goa-trip", title: "Goa trip", targetAmount: 65000, savedAmount: 28000 },
    { id: "goal-new-laptop", title: "New laptop", targetAmount: 90000, savedAmount: 34500 },
];

const DEFAULT_BILLS = [
    { id: "bill-rent", title: "House rent", amount: 18000, category: "Bills & Utilities", account: "HDFC Savings", frequency: "monthly", nextDue: "", kind: "bill", source: "manual" },
    { id: "bill-netflix", title: "Netflix", amount: 649, category: "Entertainment", account: "UPI Wallet", frequency: "monthly", nextDue: "", kind: "subscription", source: "manual" },
    { id: "bill-broadband", title: "Broadband", amount: 999, category: "Bills & Utilities", account: "HDFC Savings", frequency: "monthly", nextDue: "", kind: "bill", source: "manual" },
];

const DEFAULT_LOANS = [
    { id: "loan-education", title: "Education loan", principal: 240000, outstanding: 132000, interestRate: 8.5, emi: 5400, dueDate: "", account: "HDFC Savings" },
];

const MONTHLY_TEMPLATE = [
    { day: 1, title: "Salary credit", subtitle: "Monthly salary", category: "Income", account: "HDFC Savings", amount: 92000, type: "income", paymentMode: "Bank transfer" },
    { day: 2, title: "House rent", subtitle: "Monthly rent", category: "Bills & Utilities", account: "HDFC Savings", amount: 18000, type: "expense", paymentMode: "Bank transfer" },
    { day: 3, title: "Freelance project", subtitle: "UI redesign", category: "Freelance", account: "HDFC Savings", amount: 18000, type: "income", paymentMode: "Bank transfer" },
    { day: 4, title: "BigBasket groceries", subtitle: "Weekly groceries", category: "Groceries", account: "UPI Wallet", amount: 3450, type: "expense", paymentMode: "UPI" },
    { day: 5, title: "Electricity bill", subtitle: "BESCOM", category: "Bills & Utilities", account: "UPI Wallet", amount: 2150, type: "expense", paymentMode: "UPI" },
    { day: 6, title: "Swiggy dinner", subtitle: "Food delivery", category: "Food & Dining", account: "UPI Wallet", amount: 680, type: "expense", paymentMode: "UPI" },
    { day: 8, title: "SIP investment", subtitle: "Index fund SIP", category: "Income", account: "SIP Investments", amount: 10000, type: "transaction", toAccount: "SIP Investments", paymentMode: "Bank transfer" },
    { day: 9, title: "Metro card recharge", subtitle: "Commute", category: "Travel", account: "UPI Wallet", amount: 800, type: "expense", paymentMode: "UPI" },
    { day: 11, title: "Cafe coffee", subtitle: "Weekend catch-up", category: "Food & Dining", account: "Cash", amount: 420, type: "expense", paymentMode: "Cash" },
    { day: 12, title: "Netflix subscription", subtitle: "Entertainment", category: "Entertainment", account: "UPI Wallet", amount: 649, type: "expense", paymentMode: "UPI" },
    { day: 14, title: "Pharmacy", subtitle: "Medicines", category: "Health", account: "UPI Wallet", amount: 1250, type: "expense", paymentMode: "UPI" },
    { day: 15, title: "Online course", subtitle: "Skill upgrade", category: "Learning", account: "HDFC Savings", amount: 2999, type: "expense", paymentMode: "Card" },
    { day: 17, title: "Amazon shopping", subtitle: "Home essentials", category: "Shopping", account: "HDFC Savings", amount: 4350, type: "expense", paymentMode: "Card" },
    { day: 19, title: "Fresh vegetables", subtitle: "Local market", category: "Groceries", account: "Cash", amount: 980, type: "expense", paymentMode: "Cash" },
    { day: 21, title: "Movie tickets", subtitle: "Weekend outing", category: "Entertainment", account: "UPI Wallet", amount: 900, type: "expense", paymentMode: "UPI" },
    { day: 23, title: "Broadband bill", subtitle: "Fiber plan", category: "Bills & Utilities", account: "HDFC Savings", amount: 999, type: "expense", paymentMode: "UPI" },
    { day: 24, title: "Uber rides", subtitle: "City travel", category: "Travel", account: "UPI Wallet", amount: 740, type: "expense", paymentMode: "UPI" },
    { day: 26, title: "Lunch with team", subtitle: "Office lunch", category: "Food & Dining", account: "UPI Wallet", amount: 1350, type: "expense", paymentMode: "UPI" },
    { day: 28, title: "Gym membership", subtitle: "Monthly plan", category: "Health", account: "HDFC Savings", amount: 2200, type: "expense", paymentMode: "UPI" },
];

function buildDemoTransactions(userId) {
    const now = new Date();
    const today = now.getDate();
    const rows = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        const maxDay = offset === 0 ? today : new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
        const label = monthLabel(monthDate);

        for (const item of MONTHLY_TEMPLATE) {
            if (item.day > maxDay) continue;
            const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), item.day, 10, 30);
            rows.push({
                userId,
                date: datePart(date),
                time: "10:30",
                month: label,
                title: item.title,
                subtitle: item.subtitle,
                category: item.category,
                account: item.account,
                toAccount: item.toAccount || "",
                amount: item.amount,
                type: item.type,
                notes: "",
                paymentMode: item.paymentMode,
                tags: [],
            });
        }
    }

    // A couple of recent entries on the current date for TODAY / RECENT views.
    if (today >= 2) {
        rows.push({
            userId,
            date: datePart(now),
            time: "09:15",
            month: monthLabel(now),
            title: "Morning coffee",
            subtitle: "Cafe",
            category: "Food & Dining",
            account: "UPI Wallet",
            amount: 180,
            type: "expense",
            paymentMode: "UPI",
            tags: [],
        });
    }
    if (today >= 1) {
        rows.push({
            userId,
            date: datePart(now),
            time: "08:00",
            month: monthLabel(now),
            title: "Freelance consultation",
            subtitle: "Advisory call",
            category: "Freelance",
            account: "HDFC Savings",
            amount: 4500,
            type: "income",
            paymentMode: "Bank transfer",
            tags: [],
        });
    }

    return rows;
}

function defaultSnapshot() {
    const today = datePart(new Date());
    return {
        budgets: DEFAULT_BUDGETS,
        accounts: DEFAULT_ACCOUNTS,
        goals: DEFAULT_GOALS,
        bills: DEFAULT_BILLS.map((bill) => ({ ...bill, nextDue: bill.nextDue || today })),
        loans: DEFAULT_LOANS,
    };
}

/**
 * Restores a usable starter dataset for a member whose account is empty.
 * Runs once per user (guarded by user.demoSeeded) and can be disabled with
 * SEED_DEMO_DATA=false.
 */
export async function ensureDemoDataForUser(user) {
    if (!user || user.role !== "user") return user;
    if (process.env.SEED_DEMO_DATA === "false") return user;
    if (user.demoSeeded) return user;

    try {
        const count = await Transaction.countDocuments({ userId: user._id });
        if (count === 0) {
            await Transaction.insertMany(buildDemoTransactions(user._id));
        }
        const snapshot = user.financeSnapshot || {};
        const defaults = defaultSnapshot();
        for (const key of Object.keys(defaults)) {
            if (!Array.isArray(snapshot[key]) || snapshot[key].length === 0) {
                snapshot[key] = defaults[key];
            }
        }
        user.financeSnapshot = snapshot;
        user.demoSeeded = true;
        await user.save();
    } catch (err) {
        console.error("Demo data bootstrap failed:", err.message);
    }
    return user;
}
