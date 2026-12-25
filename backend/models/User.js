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
        email: { type: String, default: "", trim: true, lowercase: true },
        googleSub: { type: String, default: "", index: true },
        passwordHash: { type: String, default: "" },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
            index: true,
        },
        avatarUrl: { type: String, default: "" },
        profileDate: { type: String, default: "" },
        lastLoginAt: { type: Date, default: null },
        financeSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
        demoSeeded: { type: Boolean, default: false },
        demoSeedVersion: { type: String, default: "" },
        passwordResetCodeHash: { type: String, default: "" },
        passwordResetExpiresAt: { type: Date, default: null },
        whatsappPhone: { type: String, default: "", index: true },
        whatsappLinkCodeHash: { type: String, default: "" },
        whatsappLinkCodeExpiresAt: { type: Date, default: null },
        whatsappNotifications: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
