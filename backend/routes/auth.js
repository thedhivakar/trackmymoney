import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";
const COOKIE_NAME = "token";
const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;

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
    };
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
    try {
        const name = String(req.body?.name || "").trim();
        const username = String(req.body?.username || "")
            .trim()
            .toLowerCase();
        const password = String(req.body?.password || "");

        if (!name) {
            return res.status(400).json({ message: "Full name is required." });
        }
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

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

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

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
    res.clearCookie(COOKIE_NAME, { path: "/" });
    return res.json({ ok: true });
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res) => {
    return res.json({ user: serializeUser(req.user, req.authRole) });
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