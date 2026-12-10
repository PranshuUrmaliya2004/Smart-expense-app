import jwt from "jsonwebtoken";
import { authError, getJwtSecret, readSessionCookie } from "../auth.js";
import { User } from "../models/User.js";

export async function requireAuth(request, _response, next) {
  const token = readSessionCookie(request);
  if (!token) throw authError(401, "Please sign in to continue.");

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret());
  } catch {
    throw authError(401, "Your session has expired. Please sign in again.");
  }

  const user = await User.findById(payload.sub).select("_id name email legacyOwner");
  if (!user) throw authError(401, "Your account could not be found. Please sign in again.");

  request.user = user;
  return next();
}
