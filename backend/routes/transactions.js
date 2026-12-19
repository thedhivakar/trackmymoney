import express from "express";
import mongoose from "mongoose";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";
import { sendWhatsAppNotification } from "./whatsapp.js";

const router = express.Router();

const ALLOWED_FIELDS = [
    "date",
    "time",
    "month",
    "title",
    "subtitle",
    "category",
    "account",
    "toAccount",
    "amount",
    "type",
    "referenceId",
    "notes",
    "paymentMode",
    "location",
    "tags",
    "receiptName",
    "receiptDataUrl",
];

function pickAllowedFields(body = {}) {
    const clean = {};
    for (const key of ALLOWED_FIELDS) {
        if (body[key] !== undefined) {
            clean[key] = body[key];
        }
    }
    return clean;
}

// "transaction" is a transfer between the user's own accounts. It keeps a
// positive amount so it is never counted as an expense, and the frontend
// excludes it from income totals as well.
const ALLOWED_TYPES = new Set(["income", "expense", "transaction"]);

function normalizeType(value) {
    return ALLOWED_TYPES.has(value) ? value : "expense";
}

function signedAmountFor(type, amount) {
    return type === "expense" ? -Math.abs(amount) : Math.abs(amount);
}

// GET /api/transactions
router.get("/", async (req, res, next) => {
    try {
        const query = { userId: req.user._id };
        if (req.query.month && req.query.month !== "all") {
            query.month = req.query.month;
        }
        if (req.query.account && req.query.account !== "all") {
            query.$or = [
                { account: req.query.account },
                { toAccount: req.query.account },
            ];
        }
        if (req.query.category && req.query.category !== "all") {
            query.category = req.query.category;
        }

        const transactions = await Transaction.find(query).sort({
            createdAt: -1,
            _id: -1,
        });

        res.json({ transactions });
    } catch (err) {
        next(err);
    }
});

// GET /api/transactions/:id
router.get("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid transaction ID" });
        }

        const tx = await Transaction.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!tx) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        res.json({ transaction: tx });
    } catch (err) {
        next(err);
    }
});

// POST /api/transactions
router.post("/", async (req, res, next) => {
    try {
        const data = pickAllowedFields(req.body);
        const numericAmount = Number(data.amount);
        if (Number.isNaN(numericAmount)) {
            return res.status(400).json({ message: "Valid amount is required" });
        }

        const type = normalizeType(data.type);
        const signedAmount = signedAmountFor(type, numericAmount);

        let toAccount = String(data.toAccount ?? "").trim();
        if (type === "transaction") {
            const fromAccount = String(data.account ?? "").trim();
            if (!toAccount) {
                return res.status(400).json({
                    message: "Choose the destination account for this transfer.",
                });
            }
            if (
                fromAccount &&
                fromAccount.toLowerCase() === toAccount.toLowerCase()
            ) {
                return res.status(400).json({
                    message: "From and To accounts must be different.",
                });
            }
        } else {
            toAccount = "";
        }

        const created = await Transaction.create({
            ...data,
            userId: req.user._id,
            type,
            amount: signedAmount,
            toAccount,
        });

        if (process.env.WHATSAPP_NOTIFICATION_TEMPLATE) {
            void User.findById(req.user._id).then((user) => {
                if (!user?.whatsappPhone || !user.whatsappNotifications) return;
                return sendWhatsAppNotification(user.whatsappPhone,
                    `${created.type === "income" ? "Income" : created.type === "expense" ? "Expense" : "Transfer"} recorded: ${created.title} · ₹${Math.round(Math.abs(created.amount)).toLocaleString("en-IN")} · ${created.date}`);
            }).catch((error) => console.error("WhatsApp transaction notification failed:", error.message));
        }

        res.status(201).json({ transaction: created });
    } catch (err) {
        next(err);
    }
});

// PATCH /api/transactions/:id
router.patch("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid transaction ID" });
        }

        const existing = await Transaction.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!existing) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        const patch = pickAllowedFields(req.body);

        if (patch.amount !== undefined || patch.type !== undefined) {
            const nextType = normalizeType(patch.type ?? existing.type);
            const rawAmount =
                patch.amount !== undefined ? Number(patch.amount) : existing.amount;
            if (Number.isNaN(rawAmount)) {
                return res.status(400).json({ message: "Invalid amount" });
            }
            patch.type = nextType;
            patch.amount = signedAmountFor(nextType, rawAmount);

            if (nextType === "transaction") {
                const fromAccount = String(
                    patch.account ?? existing.account ?? ""
                ).trim();
                const toAccount = String(
                    patch.toAccount ?? existing.toAccount ?? ""
                ).trim();
                if (!toAccount) {
                    return res.status(400).json({
                        message: "Choose the destination account for this transfer.",
                    });
                }
                if (
                    fromAccount &&
                    fromAccount.toLowerCase() === toAccount.toLowerCase()
                ) {
                    return res.status(400).json({
                        message: "From and To accounts must be different.",
                    });
                }
                patch.toAccount = toAccount;
            } else {
                patch.toAccount = "";
            }
        }

        Object.assign(existing, patch);
        const saved = await existing.save();

        res.json({ transaction: saved });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/transactions/:id
router.delete("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid transaction ID" });
        }

        const deleted = await Transaction.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!deleted) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        res.json({ ok: true, id: req.params.id });
    } catch (err) {
        next(err);
    }
});

export default router;
