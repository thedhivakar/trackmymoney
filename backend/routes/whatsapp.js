import crypto from "node:crypto";
import express from "express";
import { User } from "../models/User.js";
import { Transaction } from "../models/Transaction.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const graphApiVersion = /^v\d+\.0$/.test(process.env.WHATSAPP_GRAPH_API_VERSION || "") ? process.env.WHATSAPP_GRAPH_API_VERSION : "v27.0";
const linkAttempts = new Map();
const money = (value) => `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(Math.abs(Number(value) || 0)))}`;
const signedMoney = (value) => `${Number(value) < 0 ? "−" : ""}${money(value)}`;
const normalizePhone = (value) => String(value || "").replace(/\D/g, "");
const localDate = (date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: process.env.FINANCE_TIMEZONE || "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const hashLinkCode = (code) => crypto.createHmac("sha256", process.env.JWT_SECRET || process.env.WHATSAPP_APP_SECRET || "dev-secret-change-in-production").update(code).digest("hex");

export async function sendWhatsAppMessage(to, body) {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (!token || !phoneId) {
        console.error("WhatsApp missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID");
        return;
    }
    const response = await fetch(`https://graph.facebook.com/${graphApiVersion}/${phoneId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body } }),
    });
    if (!response.ok) {
        const details = await response.text().catch(() => "");
        throw new Error(`WhatsApp send failed (${response.status}): ${details}`);
    }
}

export async function sendWhatsAppNotification(to, body) {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const templateName = process.env.WHATSAPP_NOTIFICATION_TEMPLATE;
    if (!token || !phoneId || !templateName) return;
    const response = await fetch(`https://graph.facebook.com/${graphApiVersion}/${phoneId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            messaging_product: "whatsapp",
            to,
            type: "template",
            template: {
                name: templateName,
                language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en" },
                components: [{ type: "body", parameters: [{ type: "text", text: body.slice(0, 1024) }] }],
            },
        }),
    });
    if (!response.ok) {
        const details = await response.text().catch(() => "");
        throw new Error(`WhatsApp notification failed (${response.status}): ${details}`);
    }
}

function verifySignature(req) {
    const secret = process.env.WHATSAPP_APP_SECRET;
    if (!secret) return process.env.NODE_ENV !== "production";
    const signature = req.get("x-hub-signature-256") || "";
    const expected = `sha256=${crypto.createHmac("sha256", secret).update(req.rawBody || "").digest("hex")}`;
    return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

function helpText(name = "there") {
    return `Hi ${name}! Try:\nRECENT — latest transactions\nTODAY — today's expenses\nMONTH — this month's income, expenses and savings\nBUDGET — remaining category budgets\nGOALS — savings goals progress\nBILLS — upcoming bills & subscriptions\nLOANS — loan outstanding & EMIs\nACCOUNTS — account summary\nSAVE — AI savings tips\nREPORT — 6-month income vs spending\nSTOP — turn off WhatsApp notifications`;
}

function allowLinkAttempt(phone) {
    const now = Date.now();
    const previous = linkAttempts.get(phone);
    if (previous && now - previous.startedAt < 10 * 60 * 1000) {
        if (previous.count >= 8) return false;
        previous.count += 1;
    } else {
        linkAttempts.set(phone, { startedAt: now, count: 1 });
    }
    if (linkAttempts.size > 10000) {
        for (const [key, value] of linkAttempts) {
            if (now - value.startedAt >= 10 * 60 * 1000) linkAttempts.delete(key);
        }
    }
    return true;
}

async function replyFor(user, text) {
    const command = text.trim().toLowerCase();
    if (/^(hi|hello|help|menu|start)$/.test(command)) return helpText(user.name);
    if (command === "stop") {
        user.whatsappNotifications = false;
        await user.save();
        return "WhatsApp notifications are off. You can still request summaries any time.";
    }
    const rows = await Transaction.find({ userId: user._id }).sort({ date: -1, time: -1, _id: -1 }).lean();
    const today = localDate();
    const txDate = (tx) => (/^\d{4}-\d{2}-\d{2}$/.test(tx.date || "") ? tx.date : "");
    const expenses = (list) => list.filter((tx) => tx.type === "expense" || Number(tx.amount) < 0);
    if (/^(recent|transactions|last transactions)$/.test(command)) {
        const recent = rows.slice(0, 5);
        return recent.length ? `Recent transactions:\n${recent.map((tx) => `${tx.type === "income" || Number(tx.amount) > 0 ? "+" : "−"}${money(tx.amount)} · ${tx.title} · ${tx.date}`).join("\n")}` : "No transactions yet.";
    }
    if (/^(today|today's expenses|expenses today)$/.test(command)) {
        const todayExpenses = expenses(rows.filter((tx) => txDate(tx) === today));
        return `Today's expenses: ${money(todayExpenses.reduce((sum, tx) => sum + Math.abs(tx.amount), 0))}\n${todayExpenses.length ? todayExpenses.slice(0, 8).map((tx) => `• ${tx.title}: ${money(tx.amount)}`).join("\n") : "No expenses recorded today."}`;
    }
    const thisMonth = rows.filter((tx) => txDate(tx).startsWith(today.slice(0, 7)));
    const incomeTotal = thisMonth.filter((tx) => tx.type === "income" || Number(tx.amount) > 0).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    const expenseTotal = expenses(thisMonth).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    if (/^(month|monthly|summary|monthly summary)$/.test(command)) return `This month\nIncome: ${money(incomeTotal)}\nExpenses: ${money(expenseTotal)}\nNet savings: ${signedMoney(incomeTotal - expenseTotal)}`;
    if (/^(savings|saving|savings summary)$/.test(command)) return `This month's savings: ${signedMoney(incomeTotal - expenseTotal)} (${incomeTotal ? Math.round(((incomeTotal - expenseTotal) / incomeTotal) * 100) : 0}% of income).`;
    if (/^(budget|budgets|remaining budget)$/.test(command)) {
        const budgets = user.financeSnapshot?.budgets;
        if (!Array.isArray(budgets) || budgets.length === 0) return "No synced budgets found. Open Budgets on TrackMyMoney to sync your budget list.";
        return `Budget remaining this month:\n${budgets.slice(0, 12).map((b) => {
            const spent = expenses(thisMonth).filter((tx) => tx.category === b.category).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
            return `• ${b.category}: ${signedMoney(Number(b.limit) - spent)} left of ${money(b.limit)}`;
        }).join("\n")}`;
    }
    if (/^(accounts|account|account summary)$/.test(command)) {
        const accounts = user.financeSnapshot?.accounts;
        if (!Array.isArray(accounts) || !accounts.length) return "No synced accounts found. Open Accounts on TrackMyMoney to sync your account list.";
        return `Accounts (${accounts.length}):\n${accounts.slice(0, 12).map((account) => {
            let balance = Number(account.balance ?? account.openingBalance) || 0;
            for (const tx of rows) {
                if (tx.account === account.name) {
                    if (tx.type === "transaction") balance -= Math.abs(tx.amount);
                    else balance += Number(tx.amount) || 0;
                }
                if (tx.type === "transaction" && tx.toAccount === account.name) balance += Math.abs(tx.amount);
            }
            return `• ${account.name}: ${signedMoney(balance)}`;
        }).join("\n")}`;
    }
    if (/^(goals|savings goals|goal)$/.test(command)) {
        const goals = user.financeSnapshot?.goals;
        if (!Array.isArray(goals) || !goals.length) return "No synced savings goals found. Open Goals on TrackMyMoney to sync them.";
        return `Savings goals:\n${goals.slice(0, 10).map((g) => {
            const pct = Number(g.targetAmount) ? Math.round((Number(g.savedAmount) / Number(g.targetAmount)) * 100) : 0;
            return `• ${g.title}: ${money(g.savedAmount)} of ${money(g.targetAmount)} (${pct}%)`;
        }).join("\n")}`;
    }
    if (/^(bills|bill|subscriptions|upcoming bills)$/.test(command)) {
        const bills = user.financeSnapshot?.bills;
        if (!Array.isArray(bills) || !bills.length) return "No synced bills found. Open Bills & EMI on TrackMyMoney to sync them.";
        return `Bills & subscriptions:\n${bills.slice(0, 12).map((b) => `• ${b.title}: ${money(b.amount)} · ${b.frequency || "monthly"}${b.nextDue ? ` · due ${b.nextDue}` : ""}`).join("\n")}`;
    }
    if (/^(loans|loan|emis|emi)$/.test(command)) {
        const loans = user.financeSnapshot?.loans;
        if (!Array.isArray(loans) || !loans.length) return "No synced loans found. Open Loans on TrackMyMoney to sync them.";
        return `Loans:\n${loans.slice(0, 10).map((l) => `• ${l.title}: ${money(l.outstanding)} left, EMI ${money(l.emi)}`).join("\n")}`;
    }
    if (/^(report|reports|export|six months|6 months)$/.test(command)) {
        const months = new Map();
        for (const tx of rows) {
            const key = txDate(tx).slice(0, 7);
            if (!key) continue;
            const entry = months.get(key) || { income: 0, expense: 0 };
            if (tx.type === "income" || Number(tx.amount) > 0) entry.income += Math.abs(tx.amount);
            else if (tx.type !== "transaction") entry.expense += Math.abs(tx.amount);
            months.set(key, entry);
        }
        const list = [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-6);
        if (!list.length) return "No report data yet. Add transactions in TrackMyMoney to see your 6-month report.";
        return `6-month report:\n${list.map(([m, e]) => `• ${m}: in ${money(e.income)} · out ${money(e.expense)}`).join("\n")}\nOpen Reports in the app to export CSV or PDF.`;
    }
    if (/^(save|ai|tips|ai bot|savings tips|coach)$/.test(command)) {
        const categorySpend = new Map();
        for (const tx of expenses(thisMonth)) {
            categorySpend.set(tx.category, (categorySpend.get(tx.category) || 0) + Math.abs(tx.amount));
        }
        const top = [...categorySpend.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
        const tip = top.length
            ? `Your top spending this month is ${top[0][0]} (${money(top[0][1])}). Trimming it by 15% would save ${money(top[0][1] * 0.15)}.`
            : "Start logging expenses to get personalized AI savings tips.";
        const budgetLines = Array.isArray(user.financeSnapshot?.budgets)
            ? user.financeSnapshot.budgets.slice(0, 3).map((b) => {
                const spent = expenses(thisMonth).filter((tx) => tx.category === b.category).reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
                return `• ${b.category}: ${signedMoney(Number(b.limit) - spent)} left`;
            }).join("\n")
            : "";
        return `AI savings assistant\n${tip}${budgetLines ? `\nBudget watch:\n${budgetLines}` : ""}\nAsk BUDGET or GOALS for more details.`;
    }
    return helpText(user.name);
}

// Meta webhook verification handshake.
router.get("/webhook", (req, res) => {
    if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === process.env.WHATSAPP_VERIFY_TOKEN) {
        return res.status(200).send(req.query["hub.challenge"]);
    }
    return res.sendStatus(403);
});

router.post("/webhook", async (req, res) => {
    if (!verifySignature(req)) return res.sendStatus(401);
    try {
        const messages = (req.body?.entry || []).flatMap((entry) =>
            (entry.changes || []).flatMap((change) => change.value?.messages || [])
        );
        for (const message of messages) {
            if (message.type !== "text") continue;
            const sender = normalizePhone(message.from);
            const text = String(message.text?.body || "").trim();
            const link = /^link\s+(\d{6})$/i.exec(text);
            if (link) {
                if (!allowLinkAttempt(sender)) {
                    await sendWhatsAppMessage(sender, "Too many link attempts. Please wait ten minutes and generate a new code in Settings.");
                    continue;
                }
                const hash = hashLinkCode(link[1]);
                // Accept codes generated by the original implementation until they expire.
                const legacyHash = crypto.createHash("sha256").update(link[1]).digest("hex");
                const user = await User.findOne({
                    whatsappLinkCodeHash: { $in: [hash, legacyHash] },
                    whatsappLinkCodeExpiresAt: { $gt: new Date() },
                });
                if (!user) {
                    await sendWhatsAppMessage(sender, "That link code is invalid or expired. Generate a new one in TrackMyMoney Settings.");
                    continue;
                }
                const alreadyLinked = await User.findOne({ whatsappPhone: sender, _id: { $ne: user._id } });
                if (alreadyLinked) {
                    await sendWhatsAppMessage(sender, "This number is already linked to another TrackMyMoney account. Unlink it there before linking it again.");
                    continue;
                }
                user.whatsappPhone = sender;
                user.whatsappLinkCodeHash = "";
                user.whatsappLinkCodeExpiresAt = null;
                await user.save();
                await sendWhatsAppMessage(sender, "Your TrackMyMoney account is linked. Send HELP to see what you can ask.");
                continue;
            }
            const user = await User.findOne({ whatsappPhone: sender });
            if (user) await sendWhatsAppMessage(sender, await replyFor(user, text));
        }
        return res.sendStatus(200);
    } catch (error) {
        console.error("WhatsApp webhook processing failed:", error.message);
        return res.sendStatus(200);
    }
});

router.post("/link-code", requireAuth, async (req, res, next) => {
    try {
        const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
        const user = await User.findById(req.user._id);
        user.whatsappLinkCodeHash = hashLinkCode(code);
        user.whatsappLinkCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();
        res.json({ code, expiresInMinutes: 10, businessNumber: process.env.WHATSAPP_DISPLAY_NUMBER || "your TrackMyMoney WhatsApp number" });
    } catch (error) {
        next(error);
    }
});

router.patch("/preferences", requireAuth, async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (typeof req.body?.notifications === "boolean") user.whatsappNotifications = req.body.notifications;
        if (req.body?.unlink === true) {
            user.whatsappPhone = "";
            user.whatsappNotifications = false;
            user.whatsappLinkCodeHash = "";
            user.whatsappLinkCodeExpiresAt = null;
        }
        await user.save();
        res.json({
            linked: Boolean(user.whatsappPhone),
            notifications: user.whatsappNotifications,
            phone: user.whatsappPhone ? `••••${user.whatsappPhone.slice(-4)}` : "",
        });
    } catch (error) {
        next(error);
    }
});

router.get("/status", requireAuth, (req, res) =>
    res.json({
        linked: Boolean(req.user.whatsappPhone),
        notifications: req.user.whatsappNotifications,
        phone: req.user.whatsappPhone ? `••••${req.user.whatsappPhone.slice(-4)}` : "",
        businessNumber: process.env.WHATSAPP_DISPLAY_NUMBER || "",
    })
);

router.post("/sync", requireAuth, async (req, res, next) => {
    try {
        const set = {};
        if (Array.isArray(req.body?.budgets)) {
            set["financeSnapshot.budgets"] = req.body.budgets.slice(0, 100).map(({ category, limit }) => ({
                category: String(category || "").slice(0, 80),
                limit: Math.max(0, Number(limit) || 0),
            }));
        }
        if (Array.isArray(req.body?.accounts)) {
            set["financeSnapshot.accounts"] = req.body.accounts.slice(0, 100).map(({ name, balance, openingBalance }) => ({
                name: String(name || "").slice(0, 80),
                balance: Number.isFinite(Number(balance)) ? Number(balance) : Number(openingBalance) || 0,
            }));
        }
        if (Array.isArray(req.body?.goals)) {
            set["financeSnapshot.goals"] = req.body.goals.slice(0, 100).map(({ title, targetAmount, savedAmount }) => ({
                title: String(title || "").slice(0, 80),
                targetAmount: Math.max(0, Number(targetAmount) || 0),
                savedAmount: Math.max(0, Number(savedAmount) || 0),
            }));
        }
        if (Array.isArray(req.body?.bills)) {
            set["financeSnapshot.bills"] = req.body.bills.slice(0, 100).map(({ title, amount, frequency, nextDue }) => ({
                title: String(title || "").slice(0, 80),
                amount: Math.max(0, Number(amount) || 0),
                frequency: String(frequency || "monthly").slice(0, 40),
                nextDue: String(nextDue || "").slice(0, 40),
            }));
        }
        if (Array.isArray(req.body?.loans)) {
            set["financeSnapshot.loans"] = req.body.loans.slice(0, 100).map(({ title, outstanding, emi }) => ({
                title: String(title || "").slice(0, 80),
                outstanding: Math.max(0, Number(outstanding) || 0),
                emi: Math.max(0, Number(emi) || 0),
            }));
        }
        if (Object.keys(set).length) {
            await User.updateOne({ _id: req.user._id }, { $set: set });
        }
        res.json({ ok: true });
    } catch (error) {
        next(error);
    }
});

export default router;
