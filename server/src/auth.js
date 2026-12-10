import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "pennywise_session";
export const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

export function authError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function normalizeEmail(value) {
  const email = String(value || "")
    .trim()
    .toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw authError(400, "Enter a valid email address.");
  }
  return email;
}

export function validatePassword(value) {
  const password = String(value || "");
  const length = Buffer.byteLength(password, "utf8");
  if (length < 8) throw authError(400, "Password must be at least 8 characters.");
  if (length > 72) throw authError(400, "Password must be no more than 72 bytes.");
  return password;
}

export function getJwtSecret(secret = process.env.JWT_SECRET) {
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must be set to a random value of at least 32 bytes.");
  }
  return secret;
}

export function createSessionToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), { expiresIn: "7d" });
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setSessionCookie(response, userId) {
  response.cookie(AUTH_COOKIE, createSessionToken(userId), {
    ...cookieOptions(),
    maxAge: SESSION_DURATION,
  });
}

export function clearSessionCookie(response) {
  response.clearCookie(AUTH_COOKIE, cookieOptions());
}

export function readSessionCookie(request) {
  const cookies = String(request.headers.cookie || "").split(";");
  const cookie = cookies.find((item) => item.trim().startsWith(`${AUTH_COOKIE}=`));
  return cookie ? cookie.trim().slice(AUTH_COOKIE.length + 1) : "";
}

export function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email };
}
