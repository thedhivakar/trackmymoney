import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { seedDemoDataForUser } from "../services/demoSeed.js";

const router = express.Router();

// Testing helper: loads full-year demo data into every page for the signed-in member.
// Disabled in production builds.
router.post("/", requireAuth, async (req, res, next) => {
    try {
        if (process.env.NODE_ENV === "production") {
            return res.status(404).json({ message: "Demo seeding is unavailable." });
        }

        const currentYear = new Date().getFullYear();
        const requestedYear = Number(req.body?.year ?? req.query?.year ?? currentYear);
        const year = Number.isInteger(requestedYear) &&
            requestedYear >= 2000 &&
            requestedYear <= currentYear + 1
            ? requestedYear
            : currentYear;

        const result = await seedDemoDataForUser(req.user, year);
        return res.json({ ok: true, ...result });
    } catch (err) {
        return next(err);
    }
});

export default router;
