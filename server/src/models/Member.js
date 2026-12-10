import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
  },
  { timestamps: true }
);

export const Member = mongoose.model("Member", memberSchema);
