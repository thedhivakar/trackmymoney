import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

export async function requireAuth(req, res, next) {
    try {
        const cookieToken = req.cookies?.token;
        const authHeader = req.headers.authorization;
        const bearerToken =
            authHeader && authHeader.startsWith("Bearer ")
                ? authHeader.slice(7).trim()
                : null;

        const token = cookieToken || bearerToken;
        if (!token) {
            return res.status(401).json({ message: "Authentication required" });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const userId = decoded.sub || decoded.id || decoded.userId;
        const user = await User.findById(userId).select("-passwordHash");

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        const accountRole = user.role === "admin" ? "admin" : "user";
        const tokenRole =
            decoded.role === "admin" || decoded.role === "user"
                ? decoded.role
                : accountRole;

        req.user = user;
        req.userId = user._id;
        req.authRole =
            accountRole === "admin" && tokenRole === "admin"
                ? "admin"
                : "user";
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}

export function requireAdmin(req, res, next) {
    if (req.authRole !== "admin") {
        return res
            .status(403)
            .json({ message: "Administrator access is required." });
    }
    return next();
}