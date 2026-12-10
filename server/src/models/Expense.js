import mongoose from "mongoose";

const shareSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ["Food", "Travel", "Home", "Transport", "Shopping", "Entertainment", "Other"],
      default: "Other",
    },
    amount: { type: Number, required: true, min: 0.01 },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
    participants: { type: [shareSchema], validate: (value) => value.length > 0 },
    splitType: { type: String, enum: ["equal", "percentage", "custom"], required: true },
    date: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

export const Expense = mongoose.model("Expense", expenseSchema);
