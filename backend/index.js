import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import authRouter from "./routes/auth.js";
import transactionsRouter from "./routes/transactions.js";
import adminRouter from "./routes/admin.js";
import whatsappRouter from "./routes/whatsapp.js";
import demoSeedRouter from "./routes/demoSeed.js";
import { User } from "./models/User.js";
import { requireAdmin, requireAuth } from "./middleware/auth.js";

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/trackmymoney";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const ALLOWED_ORIGINS = new Set([
    CLIENT_ORIGIN,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]);

const app = express();

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || ALLOWED_ORIGINS.has(origin)) {
                return callback(null, true);
            }
            return callback(null, false);
        },
        credentials: true,
    })
);
app.use(cookieParser());
app.use(
    express.json({
        limit: "10mb",
        verify: (req, _res, buf) => {
            req.rawBody = buf;
        },
    })
);
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/whatsapp", whatsappRouter);
app.use("/api/transactions", requireAuth, transactionsRouter);
app.use("/api/demo-seed", requireAuth, demoSeedRouter);
app.use("/api/admin", requireAuth, requireAdmin, adminRouter);

app.use((err, _req, res, _next) => {
    console.error(err);
    if (err?.code === 11000) {
        return res.status(409).json({ message: "Duplicate record error." });
    }
    const status = err.status || err.statusCode || 500;
    res.status(status).json({
        message: err.message || "Internal server error",
    });
});

async function ensureAdminAccount() {
    const username = String(process.env.ADMIN_USERNAME || "")
        .trim()
        .toLowerCase();
    if (!username) return;

    const existing = await User.findOne({ username });
    if (existing) {
        if (existing.role !== "admin") {
            existing.role = "admin";
            await existing.save();
            console.log(`Promoted ${username} to administrator.`);
        }
        return;
    }

    const password = String(process.env.ADMIN_PASSWORD || "");
    if (password.length < 6) {
        console.warn(
            `ADMIN_USERNAME is set but "${username}" does not exist. ` +
                "Set ADMIN_PASSWORD (6+ characters) to create the account automatically."
        );
        return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({
        name:
            String(process.env.ADMIN_NAME || "").trim() || "Administrator",
        username,
        passwordHash,
        role: "admin",
        profileDate: new Date().toISOString().slice(0, 10),
    });
    console.log(`Created administrator account: ${username}`);
}

async function start() {
    if (!MONGO_URI) {
        throw new Error("MONGO_URI is missing in environment variables");
    }
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    try {
        await ensureAdminAccount();
    } catch (err) {
        console.error("Admin bootstrap failed:", err.message);
    }

    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`);
    });
}

start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
