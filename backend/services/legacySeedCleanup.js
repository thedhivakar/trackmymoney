import { Transaction } from "../models/Transaction.js";

// Exact signatures from the retired starter transactions. This is used only
// once for accounts marked by the old demo bootstrap; it never runs for new users.
const LEGACY_ROWS = [
    ["Salary credit", "Monthly salary", "Income", "HDFC Savings", 92000, "income", "Bank transfer", "10:30", ""],
    ["House rent", "Monthly rent", "Bills & Utilities", "HDFC Savings", 18000, "expense", "Bank transfer", "10:30", ""],
    ["Freelance project", "UI redesign", "Freelance", "HDFC Savings", 18000, "income", "Bank transfer", "10:30", ""],
    ["BigBasket groceries", "Weekly groceries", "Groceries", "UPI Wallet", 3450, "expense", "UPI", "10:30", ""],
    ["Electricity bill", "BESCOM", "Bills & Utilities", "UPI Wallet", 2150, "expense", "UPI", "10:30", ""],
    ["Swiggy dinner", "Food delivery", "Food & Dining", "UPI Wallet", 680, "expense", "UPI", "10:30", ""],
    ["SIP investment", "Index fund SIP", "Income", "SIP Investments", 10000, "transaction", "Bank transfer", "10:30", "SIP Investments"],
    ["Metro card recharge", "Commute", "Travel", "UPI Wallet", 800, "expense", "UPI", "10:30", ""],
    ["Cafe coffee", "Weekend catch-up", "Food & Dining", "Cash", 420, "expense", "Cash", "10:30", ""],
    ["Netflix subscription", "Entertainment", "Entertainment", "UPI Wallet", 649, "expense", "UPI", "10:30", ""],
    ["Pharmacy", "Medicines", "Health", "UPI Wallet", 1250, "expense", "UPI", "10:30", ""],
    ["Online course", "Skill upgrade", "Learning", "HDFC Savings", 2999, "expense", "Card", "10:30", ""],
    ["Amazon shopping", "Home essentials", "Shopping", "HDFC Savings", 4350, "expense", "Card", "10:30", ""],
    ["Fresh vegetables", "Local market", "Groceries", "Cash", 980, "expense", "Cash", "10:30", ""],
    ["Movie tickets", "Weekend outing", "Entertainment", "UPI Wallet", 900, "expense", "UPI", "10:30", ""],
    ["Broadband bill", "Fiber plan", "Bills & Utilities", "HDFC Savings", 999, "expense", "UPI", "10:30", ""],
    ["Uber rides", "City travel", "Travel", "UPI Wallet", 740, "expense", "UPI", "10:30", ""],
    ["Lunch with team", "Office lunch", "Food & Dining", "UPI Wallet", 1350, "expense", "UPI", "10:30", ""],
    ["Gym membership", "Monthly plan", "Health", "HDFC Savings", 2200, "expense", "UPI", "10:30", ""],
    ["Morning coffee", "Cafe", "Food & Dining", "UPI Wallet", 180, "expense", "UPI", "09:15", ""],
    ["Freelance consultation", "Advisory call", "Freelance", "HDFC Savings", 4500, "income", "Bank transfer", "08:00", ""],
];

const legacyKey = (row) => JSON.stringify([
    row.title, row.subtitle || "", row.category, row.account,
    Number(row.amount), row.type, row.paymentMode || "", row.time,
    row.toAccount || "",
]);

const LEGACY_KEYS = new Set(LEGACY_ROWS.map((row) => legacyKey({
    title: row[0], subtitle: row[1], category: row[2], account: row[3],
    amount: row[4], type: row[5], paymentMode: row[6], time: row[7], toAccount: row[8],
})));

const LEGACY_SNAPSHOT_IDS = {
    budgets: new Set(["budget-food-dining", "budget-groceries", "budget-bills-utilities", "budget-travel", "budget-shopping", "budget-entertainment", "budget-health"]),
    accounts: new Set(["account-hdfc-savings", "account-upi-wallet", "account-cash", "account-sip"]),
    goals: new Set(["goal-emergency-fund", "goal-goa-trip", "goal-new-laptop"]),
    bills: new Set(["bill-rent", "bill-netflix", "bill-broadband"]),
    loans: new Set(["loan-education"]),
};

export async function cleanLegacySeedForUser(user) {
    if (!user || user.role !== "user" || !user.demoSeeded) return user;

    const transactions = await Transaction.find({ userId: user._id });
    const seededIds = transactions
        .filter((transaction) => LEGACY_KEYS.has(legacyKey(transaction)))
        .map((transaction) => transaction._id);
    if (seededIds.length) await Transaction.deleteMany({ _id: { $in: seededIds } });

    const snapshot = user.financeSnapshot || {};
    for (const [key, ids] of Object.entries(LEGACY_SNAPSHOT_IDS)) {
        if (Array.isArray(snapshot[key])) {
            snapshot[key] = snapshot[key].filter((row) => !row || !ids.has(row.id));
        }
    }
    user.financeSnapshot = snapshot;
    user.demoSeeded = false;
    await user.save();
    return user;
}
