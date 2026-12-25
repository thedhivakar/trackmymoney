import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "crypto";
import { User } from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { cleanLegacySeedForUser } from "../services/legacySeedCleanup.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "token";
const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

function signToken(userId, role = "user") {
    return jwt.sign({ sub: userId.toString(), role }, JWT_SECRET, {
        expiresIn: "7d",
    });
}

function resolveSessionRole(userDoc, requestedRole) {
    return userDoc.role === "admin" && requestedRole === "admin"
        ? "admin"
        : "user";
}

function setAuthCookie(res, token) {
    const isProd = process.env.NODE_ENV === "production";
    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    });
}

function serializeUser(userDoc, sessionRole) {
    const role = resolveSessionRole(
        userDoc,
        sessionRole ?? (userDoc.role === "admin" ? "admin" : "user")
    );

    return {
        id: userDoc._id.toString(),
        name: userDoc.name,
        username: userDoc.username,
        role,
        avatarUrl: userDoc.avatarUrl || null,
        profileDate: userDoc.profileDate || "",
        lastLoginAt: userDoc.lastLoginAt || null,
        createdAt: userDoc.createdAt || null,
        financeSnapshot: userDoc.financeSnapshot || {},
        demoSeedVersion: userDoc.demoSeedVersion || "",
    };
}

function hashResetCode(code) {
    return createHash("sha256")
        .update(`${code}:${JWT_SECRET}`)
        .digest("hex");
}

function sanitizeBaseUsername(value) {
    const clean = String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "")
        .replace(/^[._-]+|[._-]+$/g, "");
    return (clean || "user").slice(0, 24);
}

async function generateUniqueUsername(seed) {
    const base = sanitizeBaseUsername(seed);
    let candidate = base.padEnd(3, "0").slice(0, 30);
    for (let i = 0; i < 40; i += 1) {
        const exists = await User.findOne({ username: candidate }).select("_id").lean();
        if (!exists) return candidate;
        const suffix = `_${randomBytes(2).toString("hex")}`;
        candidate = `${base.slice(0, Math.max(3, 30 - suffix.length))}${suffix}`;
    }
    return `user_${Date.now().toString(36)}`.slice(0, 30);
}

async function verifyGoogleCredential(credential) {
    if (!GOOGLE_CLIENT_ID) {
        const err = new Error("Google sign-in is not configured on the server.");
        err.status = 503;
        throw err;
    }
    const response = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(String(credential || ""))}`
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const err = new Error(data?.error_description || "Invalid Google credential.");
        err.status = 401;
        throw err;
    }
    if (data.aud !== GOOGLE_CLIENT_ID) {
        const err = new Error("Google credential is not valid for this app.");
        err.status = 401;
        throw err;
    }
    if (data.email_verified !== "true") {
        const err = new Error("Google account email is not verified.");
        err.status = 401;
        throw err;
    }
    return data;
}

async function upsertGoogleUser(payload) {
    const googleSub = String(payload.sub || "");
    const email = String(payload.email || "").trim().toLowerCase();
    const name = String(
        payload.name || payload.given_name || "Google User"
    ).trim().slice(0, 80);
    const avatarUrl = String(payload.picture || "").trim();

    let user =
        (googleSub && (await User.findOne({ googleSub }))) ||
        (email && (await User.findOne({ email })));

    if (!user) {
        const seed = email.split("@")[0] || name || "user";
        const username = await generateUniqueUsername(seed);
        user = await User.create({
            name: name || "Google User",
            username,
            email,
            googleSub,
            avatarUrl,
            role: "user",
            profileDate: new Date().toISOString().slice(0, 10),
            lastLoginAt: new Date(),
        });
    } else {
        if (googleSub && !user.googleSub) user.googleSub = googleSub;
        if (email && !user.email) user.email = email;
        if (!user.avatarUrl && avatarUrl) user.avatarUrl = avatarUrl;
        if (!user.name && name) user.name = name;
        user.lastLoginAt = new Date();
        await user.save();
    }
    return user;
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
    try {
        const username = String(req.body?.username || "")
            .trim()
            .toLowerCase();
        const password = String(req.body?.password || "");
        const name = String(req.body?.name || "").trim() || username;
        if (!USERNAME_REGEX.test(username)) {
            return res.status(400).json({
                message:
                    "Username must be 3–30 characters (letters, numbers, dots, underscores, or hyphens).",
            });
        }
        if (password.length < 6) {
            return res
                .status(400)
                .json({ message: "Password must be at least 6 characters." });
        }

        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(409).json({ message: "Username already taken." });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const now = new Date();
        const user = await User.create({
            name,
            username,
            passwordHash,
            role: "user",
            profileDate: now.toISOString().slice(0, 10),
            lastLoginAt: now,
        });

        setAuthCookie(res, signToken(user._id));
        return res.status(201).json({ user: serializeUser(user) });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
    try {
        const username = String(req.body?.username || "")
            .trim()
            .toLowerCase();
        const password = String(req.body?.password || "");

        if (!username || !password) {
            return res
                .status(400)
                .json({ message: "Username and password are required." });
        }

        let user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        if (!user.passwordHash) {
            return res.status(400).json({
                message: "This account uses Google sign-in. Continue with Google.",
            });
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        user = await cleanLegacySeedForUser(user);

        if (req.body?.role === "admin" && user.role !== "admin") {
            return res.status(403).json({
                message:
                    "This account does not have administrator access. Sign in as a member instead.",
            });
        }

        const sessionRole =
            req.body?.role === "admin" && user.role === "admin"
                ? "admin"
                : "user";

        user.lastLoginAt = new Date();
        await user.save();
        setAuthCookie(res, signToken(user._id, sessionRole));
        return res.json({ user: serializeUser(user, sessionRole) });
    } catch (err) {
        next(err);
    }
});

// GET /api/auth/google/config
router.get("/google/config", (_req, res) => {
    return res.json({
        enabled: Boolean(GOOGLE_CLIENT_ID),
        mode:
            GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
                ? "redirect"
                : GOOGLE_CLIENT_ID
                  ? "gis"
                  : "none",
        clientId: GOOGLE_CLIENT_ID,
    });
});

// GET /api/auth/google/start (OAuth redirect flow)
router.get("/google/start", (req, res) => {
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
        return res.status(503).json({
            message:
                "Google sign-in is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the backend.",
        });
    }
    const state = randomBytes(16).toString("hex");
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("google_oauth_state", state, {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
        maxAge: 10 * 60 * 1000,
        path: "/",
    });
    const redirectUri = `${req.protocol}://${req.get("host")}/api/auth/google/callback`;
    const params = new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        state,
        prompt: "select_account",
    });
    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// GET /api/auth/google/callback
router.get("/google/callback", async (req, res, next) => {
    try {
        const { code, state } = req.query;
        if (!code || !state || state !== req.cookies?.google_oauth_state) {
            return res.redirect(`${CLIENT_ORIGIN}/login?error=google_state`);
        }
        res.clearCookie("google_oauth_state", { path: "/" });

        const redirectUri = `${req.protocol}://${req.get("host")}/api/auth/google/callback`;
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code: String(code),
                client_id: GOOGLE_CLIENT_ID,
                client_secret: GOOGLE_CLIENT_SECRET,
                redirect_uri: redirectUri,
                grant_type: "authorization_code",
            }),
        });
        const tokens = await tokenRes.json().catch(() => ({}));
        if (!tokenRes.ok || !tokens.id_token) {
            return res.redirect(`${CLIENT_ORIGIN}/login?error=google_token`);
        }

        const payload = await verifyGoogleCredential(tokens.id_token);
        const user = await cleanLegacySeedForUser(await upsertGoogleUser(payload));
        setAuthCookie(res, signToken(user._id, "user"));
        return res.redirect(`${CLIENT_ORIGIN}/overview`);
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/google (Google Identity Services ID token flow)
router.post("/google", async (req, res, next) => {
    try {
        const credential = String(req.body?.credential || "");
        if (!credential) {
            return res.status(400).json({ message: "Google credential is required." });
        }

        const payload = await verifyGoogleCredential(credential);
        const user = await cleanLegacySeedForUser(await upsertGoogleUser(payload));
        setAuthCookie(res, signToken(user._id, "user"));
        return res.json({ user: serializeUser(user, "user") });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
    res.clearCookie(COOKIE_NAME, { path: "/" });
    return res.json({ ok: true });
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res, next) => {
    try {
        const user = await cleanLegacySeedForUser(req.user);
        return res.json({ user: serializeUser(user, req.authRole) });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/forgot-password — issue a one-time recovery code
router.post("/forgot-password", async (req, res, next) => {
    try {
        const identifier = String(req.body?.username || req.body?.email || "")
            .trim()
            .toLowerCase();
        if (!identifier) {
            return res.status(400).json({ message: "Enter your username or email." });
        }
        const user = await User.findOne({
            $or: [{ username: identifier }, { email: identifier }],
        });
        // Always return a generic response to avoid disclosing which accounts exist.
        const generic = {
            message: "If an account matches, a recovery code has been generated.",
        };
        if (!user || !user.passwordHash) return res.json(generic);

        const code = String(randomBytes(3).readUIntBE(0, 3) % 1000000).padStart(6, "0");
        user.passwordResetCodeHash = hashResetCode(code);
        user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();

        const emailConfigured = Boolean(
            process.env.SMTP_HOST || process.env.RESEND_API_KEY
        );
        // No mail provider is configured in local/dev setups: return the code so
        // the reset flow is usable without external email infrastructure.
        return res.json({
            ...generic,
            delivery: emailConfigured ? "email" : "local",
            ...(emailConfigured ? {} : { recoveryCode: code }),
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/reset-password — redeem recovery code and set a new password
router.post("/reset-password", async (req, res, next) => {
    try {
        const identifier = String(req.body?.username || req.body?.email || "")
            .trim()
            .toLowerCase();
        const code = String(req.body?.code || "").trim();
        const password = String(req.body?.password || "");
        if (!identifier || !code) {
            return res
                .status(400)
                .json({ message: "Username and recovery code are required." });
        }
        if (password.length < 6) {
            return res
                .status(400)
                .json({ message: "Password must be at least 6 characters." });
        }

        const user = await User.findOne({
            $or: [{ username: identifier }, { email: identifier }],
            passwordResetCodeHash: hashResetCode(code),
            passwordResetExpiresAt: { $gt: new Date() },
        });
        if (!user) {
            return res
                .status(400)
                .json({ message: "Recovery code is invalid or has expired." });
        }

        user.passwordHash = await bcrypt.hash(password, 10);
        user.passwordResetCodeHash = "";
        user.passwordResetExpiresAt = null;
        await user.save();

        setAuthCookie(res, signToken(user._id, user.role === "admin" ? "admin" : "user"));
        return res.json({
            message: "Password updated. You are now signed in.",
            user: serializeUser(user, user.role === "admin" ? "admin" : "user"),
        });
    } catch (err) {
        next(err);
    }
});

// PATCH /api/auth/preferences (Settings page)
router.patch("/preferences", requireAuth, async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        if (req.body?.name !== undefined) {
            const cleanName = String(req.body.name).trim();
            if (!cleanName) {
                return res.status(400).json({ message: "Name cannot be empty." });
            }
            user.name = cleanName;
        }

        if (req.body?.username !== undefined) {
            const cleanUsername = String(req.body.username).trim().toLowerCase();
            if (!USERNAME_REGEX.test(cleanUsername)) {
                return res.status(400).json({
                    message:
                        "Username must be 3–30 characters (letters, numbers, dots, underscores, or hyphens).",
                });
            }
            if (cleanUsername !== user.username) {
                const conflict = await User.findOne({
                    username: cleanUsername,
                    _id: { $ne: user._id },
                });
                if (conflict) {
                    return res.status(409).json({ message: "Username already in use." });
                }
                user.username = cleanUsername;
            }
        }

        if (req.body?.avatarUrl !== undefined) {
            user.avatarUrl = req.body.avatarUrl ? String(req.body.avatarUrl) : "";
        }

        if (req.body?.password !== undefined && req.body.password !== "") {
            const nextPassword = String(req.body.password);
            if (nextPassword.length < 6) {
                return res
                    .status(400)
                    .json({ message: "Password must be at least 6 characters." });
            }
            user.passwordHash = await bcrypt.hash(nextPassword, 10);
        }

        await user.save();
        return res.json({ user: serializeUser(user, req.authRole) });
    } catch (err) {
        next(err);
    }
});

export default router;
