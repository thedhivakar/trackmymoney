import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash: { type: String, required: true },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
            index: true,
        },
        avatarUrl: { type: String, default: "" },
        profileDate: { type: String, default: "" },
        lastLoginAt: { type: Date, default: null },
        whatsappNumber: {
            type: String,
            trim: true,
            default: undefined,
            unique: true,
            sparse: true,
        },
        whatsappLinkedAt: { type: Date, default: null },
        whatsappLinkCode: { type: String, default: undefined },
        whatsappLinkCodeExpires: { type: Date, default: null },
        financeSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;