import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import { parse as parseCookie } from "cookie";
import { eq } from "drizzle-orm";
import { users, type User } from "../../drizzle/schema";
import { getDb } from "../db";

export const LOCAL_SESSION_COOKIE = "pustaka_school_session";
const SESSION_DAYS = 7;
const secret = () => process.env.AUTH_SECRET || process.env.DATABASE_URL || "pustaka-cilik-development-secret";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${key}`;
}

export function verifyPassword(password: string, encoded: string | null) {
  if (!encoded?.startsWith("scrypt$")) return false;
  const [, salt, expected] = encoded.split("$");
  if (!salt || !expected) return false;
  const actual = scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expected, "hex");
  return expectedBuffer.length === actual.length && timingSafeEqual(actual, expectedBuffer);
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createLocalSession(userId: number) {
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${userId}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

function verifySession(token: string | undefined) {
  if (!token) return null;
  const [userId, expiresAt, signature] = token.split(".");
  const payload = `${userId}.${expiresAt}`;
  if (!userId || !expiresAt || !signature || Number(expiresAt) < Date.now()) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(actual, expected)) return null;
  const parsed = Number(userId);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function setLocalSession(res: Response, token: string) {
  res.cookie(LOCAL_SESSION_COOKIE, token, { httpOnly: true, secure: true, sameSite: "none", path: "/", maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function clearLocalSession(res: Response) {
  res.clearCookie(LOCAL_SESSION_COOKIE, { httpOnly: true, secure: true, sameSite: "none", path: "/" });
}

export async function authenticateLocalRequest(req: Request): Promise<User | null> {
  const headerToken = req.headers["x-pustaka-session"];
  const sessionHeader = typeof headerToken === "string" ? headerToken : undefined;
  const userId = verifySession(sessionHeader || parseCookie(req.headers.cookie ?? "")[LOCAL_SESSION_COOKIE]);
  if (!userId) return null;
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return rows[0] ?? null;
}
