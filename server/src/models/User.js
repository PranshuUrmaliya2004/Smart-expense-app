import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    legacyOwner: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.index(
  { legacyOwner: 1 },
  { unique: true, partialFilterExpression: { legacyOwner: true }, name: "one_legacy_owner" }
);

export const User = mongoose.model("User", userSchema);
