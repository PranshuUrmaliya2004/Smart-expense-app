import { Router } from "express";
import bcrypt from "bcryptjs";
import {
  authError,
  clearSessionCookie,
  normalizeEmail,
  publicUser,
  setSessionCookie,
  validatePassword,
} from "./auth.js";
import { requireAuth } from "./middleware/authenticate.js";
import { Expense } from "./models/Expense.js";
import { Group } from "./models/Group.js";
import { Member } from "./models/Member.js";
import { Settlement } from "./models/Settlement.js";
import { User } from "./models/User.js";

const router = Router();

async function claimLegacyGroups(user) {
  if (!user.legacyOwner) return;
  await Group.updateMany(
    { $or: [{ owner: { $exists: false } }, { owner: null }] },
    { $set: { owner: user._id } }
  );
}

function userInput(request) {
  const name = String(request.body.name || "").trim();
  if (!name || name.length > 60) throw authError(400, "Name must be between 1 and 60 characters.");
  return {
    name,
    email: normalizeEmail(request.body.email),
    password: validatePassword(request.body.password),
  };
}

router.post("/register", async (request, response) => {
  const details = userInput(request);
  const { password, ...accountDetails } = details;
  const passwordHash = await bcrypt.hash(password, 12);
  let user;

  try {
    user = await User.create({ ...accountDetails, passwordHash, legacyOwner: true });
  } catch (error) {
    const legacyOwnerConflict =
      error.code === 11000 &&
      (error.keyPattern?.legacyOwner || String(error.message).includes("one_legacy_owner"));
    if (!legacyOwnerConflict) {
      if (error.code === 11000) throw authError(409, "An account with this email already exists.");
      throw error;
    }
    user = await User.create({ ...accountDetails, passwordHash, legacyOwner: false });
  }

  await claimLegacyGroups(user);
  setSessionCookie(response, user._id);
  response.status(201).json({ user: publicUser(user) });
});

router.post("/login", async (request, response) => {
  const email = normalizeEmail(request.body.email);
  const password = String(request.body.password || "");
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw authError(400, "Email or password is invalid.");
  }
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw authError(401, "Email or password is incorrect.");
  }

  await claimLegacyGroups(user);
  setSessionCookie(response, user._id);
  response.json({ user: publicUser(user) });
});

router.post("/logout", (_request, response) => {
  clearSessionCookie(response);
  response.status(204).end();
});

router.delete("/account", requireAuth, async (request, response) => {
  if (request.body.confirmation !== "DELETE") {
    throw authError(400, "Type DELETE to confirm account removal.");
  }

  const user = await User.findById(request.user._id).select("+passwordHash");
  if (!user || !(await bcrypt.compare(String(request.body.password || ""), user.passwordHash))) {
    throw authError(401, "Password is incorrect.");
  }

  await claimLegacyGroups(user);
  const groups = await Group.find({ owner: user._id }).select("_id");
  const groupIds = groups.map((group) => group._id);

  if (groupIds.length) {
    const records = { group: { $in: groupIds } };
    await Settlement.deleteMany(records);
    await Expense.deleteMany(records);
    await Member.deleteMany(records);
  }
  await Group.deleteMany({ owner: user._id });
  await user.deleteOne();

  clearSessionCookie(response);
  response.status(204).end();
});

router.get("/me", requireAuth, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

router.put("/profile", requireAuth, async (request, response) => {
  const name = String(request.body.name || "").trim();
  if (!name || name.length > 60) throw authError(400, "Name must be between 1 and 60 characters.");
  const email = normalizeEmail(request.body.email);
  const currentPassword = String(request.body.currentPassword || "");
  const newPasswordValue = String(request.body.newPassword || "");

  const emailInUse = await User.exists({ email, _id: { $ne: request.user._id } });
  if (emailInUse) throw authError(409, "An account with this email already exists.");

  if (currentPassword || newPasswordValue) {
    if (!currentPassword || !newPasswordValue) {
      throw authError(400, "Enter both your current and new password to change it.");
    }
    const newPassword = validatePassword(newPasswordValue);
    const userWithPassword = await User.findById(request.user._id).select("+passwordHash");
    if (!(await bcrypt.compare(currentPassword, userWithPassword.passwordHash))) {
      throw authError(400, "Current password is incorrect.");
    }
    userWithPassword.passwordHash = await bcrypt.hash(newPassword, 12);
    userWithPassword.name = name;
    userWithPassword.email = email;
    await userWithPassword.save();
    response.json({ user: publicUser(userWithPassword) });
    return;
  }

  request.user.name = name;
  request.user.email = email;
  await request.user.save();
  response.json({ user: publicUser(request.user) });
});

export default router;
