import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import authRouter from "./routes/auth.js";
import transactionsRouter from "./routes/transactions.js";
import coachRouter from "./routes/coach.js";
import whatsappRouter from "./routes/whatsapp.js";
import { requireAuth } from "./middleware/auth.js";

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const app = express();

app.use(
    cors({
        origin: CLIENT_ORIGIN,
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
app.use("/api/transactions", requireAuth, transactionsRouter);
app.use("/api/coach", requireAuth, coachRouter);
app.use("/api/whatsapp", whatsappRouter);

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

async function start() {
    if (!MONGO_URI) {
        throw new Error("MONGO_URI is missing in environment variables");
    }
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`);
    });
}

start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});