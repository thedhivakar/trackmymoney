import express from "express";
import { Transaction } from "../models/Transaction.js";
import { buildFinanceContext } from "../services/financeContext.js";
import { buildCoachSuggestions } from "../services/coachReply.js";
import {
    generateCoachReply,
    isCoachAiConfigured,
} from "../services/coachAi.js";

const router = express.Router();

const sanitizeBudgetContext = (value) => {
    if (!Array.isArray(value)) return [];
    return value
        .map((item) => {
            const limit = Number(item?.limit);
            const spent = Number(item?.spent);
            if (!item?.category || !Number.isFinite(limit) || limit <= 0) {
                return null;
            }
            return {
                category: String(item.category).slice(0, 60),
                limit: Math.round(limit),
                spent: Number.isFinite(spent) ? Math.round(spent) : 0,
            };
        })
        .filter(Boolean)
        .slice(0, 50);
};

const sanitizeGoalContext = (value) => {
    if (!Array.isArray(value)) return [];
    return value
        .map((item) => {
            const targetAmount = Number(item?.targetAmount);
            const savedAmount = Number(item?.savedAmount);
            if (!item?.title || !Number.isFinite(targetAmount) || targetAmount <= 0) {
                return null;
            }
            return {
                title: String(item.title).slice(0, 80),
                targetAmount: Math.round(targetAmount),
                savedAmount: Number.isFinite(savedAmount)
                    ? Math.max(0, Math.round(savedAmount))
                    : 0,
            };
        })
        .filter(Boolean)
        .slice(0, 20);
};

// POST /api/coach/chat
router.post("/chat", async (req, res, next) => {
    try {
        const message = String(req.body?.message || "").trim();
        if (!message) {
            return res.status(400).json({ message: "Message is required." });
        }

        const history = Array.isArray(req.body?.history)
            ? req.body.history
            : [];

        const bodyBudgets = sanitizeBudgetContext(req.body?.context?.budgets);
        const bodyGoals = sanitizeGoalContext(req.body?.context?.goals);
        const snapshot = req.user.financeSnapshot || {};
        const budgets =
            bodyBudgets.length > 0 ? bodyBudgets : snapshot.budgets || [];
        const goals = bodyGoals.length > 0 ? bodyGoals : snapshot.goals || [];

        const transactions = await Transaction.find({
            userId: req.user._id,
        })
            .sort({ createdAt: -1, _id: -1 })
            .limit(500)
            .lean();

        const context = buildFinanceContext(transactions);
        const result = await generateCoachReply({
            message,
            history,
            context,
            budgets,
            goals,
            userName: req.user.name || req.user.username || "",
        });

        return res.json({
            reply: result.reply,
            source: result.source,
            degraded: Boolean(result.degraded),
            aiConfigured: isCoachAiConfigured(),
            suggestions: buildCoachSuggestions(context, budgets, goals),
        });
    } catch (err) {
        next(err);
    }
});

export default router;
