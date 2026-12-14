import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../models/User.js";

const username = String(process.argv[2] || "")
    .trim()
    .toLowerCase();
const role = process.argv[3] === "user" ? "user" : "admin";

if (!username) {
    console.error(
        "Usage: node scripts/setAdmin.js <username> [admin|user]\n" +
            "Example: node scripts/setAdmin.js dhivakar"
    );
    process.exit(1);
}

if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to backend/.env first.");
    process.exit(1);
}

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ username });

    if (!user) {
        console.error(`No user found with username "${username}".`);
        process.exitCode = 1;
        return;
    }

    if (user.role === role) {
        console.log(`@${user.username} already has the "${role}" role.`);
        return;
    }

    user.role = role;
    await user.save();
    console.log(
        role === "admin"
            ? `@${user.username} is now an administrator.`
            : `@${user.username} is now a standard user.`
    );
}

run()
    .catch((err) => {
        console.error("Failed to update role:", err.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect().catch(() => {});
    });
