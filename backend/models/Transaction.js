import mongoose from "mongoose";

const TRANSACTION_CATEGORIES = [
    "Health",
    "Freelance",
    "Food & Dining",
    "Learning",
    "Travel",
    "Entertainment",
    "Groceries",
    "Bills & Utilities",
    "Income",
    "Shopping",
];

const transactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        date: { type: String, required: true, trim: true },
        time: { type: String, required: true, trim: true },
        month: { type: String, required: true, trim: true, index: true },
        title: { type: String, required: true, trim: true },
        subtitle: { type: String, default: "", trim: true },
        category: {
            type: String,
            enum: TRANSACTION_CATEGORIES,
            default: "Shopping",
            index: true,
        },
        account: { type: String, required: true, trim: true, index: true },
        toAccount: { type: String, trim: true },
        amount: { type: Number, required: true },
        type: {
            type: String,
            enum: ["income", "expense", "transaction"],
            required: true,
            index: true,
        },
        referenceId: { type: String, trim: true },
        notes: { type: String, trim: true },
        paymentMode: { type: String, trim: true },
        location: { type: String, trim: true },
        tags: { type: [String], default: undefined },
        receiptName: { type: String, trim: true },
        receiptDataUrl: { type: String },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            versionKey: false,
            transform(_doc, ret) {
                ret.id = ret._id.toString();
                delete ret._id;
                return ret;
            },
        },
    }
);

export const Transaction =
    mongoose.models.Transaction ||
    mongoose.model("Transaction", transactionSchema);
export default Transaction;