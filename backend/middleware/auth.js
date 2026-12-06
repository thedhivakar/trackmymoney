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

        req.user = user;
        req.userId = user._id;
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}