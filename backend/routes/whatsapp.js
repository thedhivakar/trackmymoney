import express from "express";
import { randomInt } from "node:crypto";
import { User } from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { processBotMessage } from "../services/whatsappBot.js";
import {
    getWhatsAppConfig,
    maskPhone,
    normalizePhone,
    sendWhatsAppMessage,
    verifyWebhookSignature,
} from "../services/whatsappClient.js";

const router = express.Router();
const LINK_CODE_TTL_MS = 15 * 60 * 1000;

const UNLINKED_MESSAGE = [
    "\u{1F44B} Welcome to *Track My Money*!",
    "",
    "To connect this number:",
    "1. Open the app \u2192 *WhatsApp*",
    "2. Tap *Generate link code*",
    "3. Reply here with *link 123456* using your code",
    "",
    "Once linked, try *summary*, *budget*, or *add 250 food lunch*.",
].join("\n");

const sanitizeBudgets = (value) => {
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

const sanitizeGoals = (value) => {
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

const serializeStatus = (user) => {
    const config = getWhatsAppConfig();
    const snapshot = user.financeSnapshot || {};
    return {
        connected: Boolean(user.whatsappNumber),
        number: maskPhone(user.whatsappNumber),
        linkedAt: user.whatsappLinkedAt || null,
        provider: {
            configured: config.configured,
            mode: config.mode,
            signatureRequired: config.signatureRequired,
        },
        webhook: {
            path: config.webhookPath,
            verifyToken: config.verifyToken,
        },
        snapshot: {
            budgets: Array.isArray(snapshot.budgets)
                ? snapshot.budgets.length
                : 0,
            goals: Array.isArray(snapshot.goals) ? snapshot.goals.length : 0,
            updatedAt: snapshot.updatedAt || null,
        },
    };
};

/* ------------------------------------------------------------------ */
/* Public webhook (Meta WhatsApp Cloud API)                             */
/* ------------------------------------------------------------------ */

// GET /api/whatsapp/webhook - Meta verification handshake
router.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    const verifyToken =
        process.env.WHATSAPP_VERIFY_TOKEN || "trackmymoney-verify";

    if (mode === "subscribe" && token === verifyToken) {
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
});

// POST /api/whatsapp/webhook - incoming messages
router.post("/webhook", async (req, res) => {
    try {
        if (
            !verifyWebhookSignature(
                req.rawBody,
                req.get("x-hub-signature-256")
            )
        ) {
            return res.status(401).json({ message: "Invalid webhook signature." });
        }

        const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];

        for (const entry of entries) {
            const changes = Array.isArray(entry?.changes) ? entry.changes : [];
            for (const change of changes) {
                const value = change?.value || {};
                const messages = Array.isArray(value.messages)
                    ? value.messages
                    : [];

                for (const message of messages) {
                    const from = normalizePhone(message?.from);
                    const text = String(
                        message?.text?.body ?? message?.button?.text ?? ""
                    ).trim();

                    if (!from || !text) continue;

                    let user = await User.findOne({
                        whatsappNumber: from,
                    });

                    if (!user) {
                        const codeMatch = text.match(/\b(\d{6})\b/);
                        const candidate = codeMatch
                            ? await User.findOne({
                                  whatsappLinkCode: codeMatch[1],
                                  whatsappLinkCodeExpires: { $gt: new Date() },
                              })
                            : null;

                        if (!candidate) {
                            await sendWhatsAppMessage(from, UNLINKED_MESSAGE);
                            continue;
                        }

                        if (
                            candidate.whatsappNumber &&
                            candidate.whatsappNumber !== from
                        ) {
                            await sendWhatsAppMessage(
                                from,
                                "This account already has a linked WhatsApp number. Open *Track My Money \u2192 WhatsApp* and unlink it first."
                            );
                            continue;
                        }

                        const taken = await User.findOne({
                            whatsappNumber: from,
                            _id: { $ne: candidate._id },
                        });
                        if (taken) {
                            await sendWhatsAppMessage(
                                from,
                                "This WhatsApp number is already linked to another Track My Money account."
                            );
                            continue;
                        }

                        candidate.whatsappNumber = from;
                        candidate.whatsappLinkedAt = new Date();
                        candidate.whatsappLinkCode = undefined;
                        candidate.whatsappLinkCodeExpires = null;
                        await candidate.save();

                        await sendWhatsAppMessage(
                            from,
                            [
                                "\u2705 *WhatsApp connected*",
                                "",
                                `You are now linked as ${
                                    candidate.name || candidate.username
                                }.`,
                                "",
                                "Try *summary*, *budget*, *goals*, or *add 250 food lunch*.",
                                "Reply *help* for the full list.",
                            ].join("\n")
                        );
                        continue;
                    }

                    const result = await processBotMessage({ user, text });
                    await sendWhatsAppMessage(from, result.reply);
                }
            }
        }
    } catch (error) {
        console.error("WhatsApp webhook error:", error?.message);
    }

    // Always acknowledge quickly so Meta does not retry.
    return res.status(200).json({ received: true });
});

/* ------------------------------------------------------------------ */
/* Authenticated routes                                                */
/* ------------------------------------------------------------------ */

router.use(requireAuth);

// GET /api/whatsapp/status
router.get("/status", (req, res) => {
    return res.json(serializeStatus(req.user));
});

// POST /api/whatsapp/link - generate a short-lived link code
router.post("/link", async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        if (user.whatsappNumber) {
            return res.status(409).json({
                message:
                    "A WhatsApp number is already linked. Unlink it first to connect a different number.",
            });
        }

        const code = String(randomInt(100000, 1000000));
        const expiresAt = new Date(Date.now() + LINK_CODE_TTL_MS);

        user.whatsappLinkCode = code;
        user.whatsappLinkCodeExpires = expiresAt;
        await user.save();

        return res.json({
            code,
            expiresAt,
            instructions: [
                "Open WhatsApp and message the Track My Money business number.",
                `Send: link ${code}`,
                "The code expires in 15 minutes.",
            ],
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/whatsapp/unlink
router.post("/unlink", async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        user.whatsappNumber = undefined;
        user.whatsappLinkedAt = null;
        user.whatsappLinkCode = undefined;
        user.whatsappLinkCodeExpires = null;
        await user.save();

        return res.json({ ok: true, ...serializeStatus(user) });
    } catch (err) {
        next(err);
    }
});

// POST /api/whatsapp/simulate - test the bot inside the app
router.post("/simulate", async (req, res, next) => {
    try {
        const message = String(req.body?.message || "").trim();
        if (!message) {
            return res.status(400).json({ message: "Message is required." });
        }

        const result = await processBotMessage({
            user: req.user,
            text: message,
        });

        return res.json({
            reply: result.reply,
            action: result.action || null,
            connected: Boolean(req.user.whatsappNumber),
        });
    } catch (err) {
        next(err);
    }
});

// PUT /api/whatsapp/context - sync budgets and goals for WhatsApp replies
router.put("/context", async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        const budgets = sanitizeBudgets(req.body?.budgets);
        const goals = sanitizeGoals(req.body?.goals);
        const updatedAt = new Date();

        user.financeSnapshot = { budgets, goals, updatedAt };
        await user.save();

        return res.json({
            ok: true,
            budgets: budgets.length,
            goals: goals.length,
            updatedAt,
        });
    } catch (err) {
        next(err);
    }
});

export default router;
