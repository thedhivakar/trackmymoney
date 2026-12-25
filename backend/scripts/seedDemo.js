import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { seedDemoDataForUser } from "../services/demoSeed.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/trackmymoney";
const username = String(process.env.SEED_USERNAME || "").trim().toLowerCase();
const year = Number(process.env.SEED_YEAR) || new Date().getFullYear();

async function main() {
    await mongoose.connect(MONGO_URI);

    const user = username
        ? await User.findOne({ username })
        : await User.findOne({ role: "user" }).sort({ createdAt: 1 });

    if (!user) {
        throw new Error(
            username
                ? `No user found with username "${username}".`
                : "No member user found to seed."
        );
    }

    const result = await seedDemoDataForUser(user, year);
    console.log(
        `Seeded ${result.transactionCount} transactions for ${year} and ` +
            `finance snapshot for "${user.username}" (${user.id || user._id}).`
    );
    console.log("demoSeedVersion:", result.demoSeedVersion);
}

main()
    .catch((err) => {
        console.error("Demo seed failed:", err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
