import mongoose from "mongoose";

const settlementSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    fromMember: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
    toMember: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
    amount: { type: Number, required: true, min: 0.01 },
    status: { type: String, enum: ["pending", "completed"], default: "pending" },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Settlement = mongoose.model("Settlement", settlementSchema);
