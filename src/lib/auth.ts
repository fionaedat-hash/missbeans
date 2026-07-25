import { sql } from "~/db";
import { ensureTables } from "~/db/schema";
import bcrypt from "bcryptjs";

const SESSION_COOKIE = "missbean_sid";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days
const BCRYPT_ROUNDS = 12;

// ─── Types ───────────────────────────────────────────────

export interface SessionUser {
  id: number;
  email: string;
  name: string | null;
}

// ─── Cookie helpers ──────────────────────────────────────

function parseCookies(header: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    cookies[key] = value;
  }
  return cookies;
}

function sessionCookieHeader(sessionId: string, maxAge: number): string {
  return `${SESSION_COOKIE}=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

function clearCookieHeader(): string {
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

// ─── Auth functions ──────────────────────────────────────

/**
 * Reads the session from the request cookie, validates it against the DB,
 * and returns the user if the session is valid. Returns null otherwise.
 */
export async function getUserFromRequest(
  request: Request,
): Promise<SessionUser | null> {
  try {
    const cookies = parseCookies(request.headers.get("cookie"));
    const sessionId = cookies[SESSION_COOKIE];
    if (!sessionId) return null;

    await ensureTables();
    const s = sql();

    const rows = await s`
      SELECT u.id, u.email, u.name
      FROM sessions sess
      JOIN users u ON u.id = sess.user_id
      WHERE sess.id = ${sessionId}
        AND sess.expires_at > NOW()
    `;

    if (rows.length === 0) return null;
    const r = rows[0] as Record<string, unknown>;
    return {
      id: Number(r.id),
      email: String(r.email),
      name: r.name ? String(r.name) : null,
    };
  } catch {
    return null;
  }
}

export async function signUp(
  email: string,
  password: string,
  name?: string,
): Promise<{ user: SessionUser; sessionId: string }> {
  await ensureTables();
  const s = sql();

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const rows = await s`
    INSERT INTO users (email, password_hash, name)
    VALUES (${email}, ${passwordHash}, ${name ?? null})
    RETURNING id, email, name
  `;

  const user = rows[0] as Record<string, unknown>;
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SEC * 1000);

  await s`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${sessionId}, ${Number(user.id)}, ${expiresAt.toISOString()})
  `;

  return {
    user: {
      id: Number(user.id),
      email: String(user.email),
      name: user.name ? String(user.name) : null,
    },
    sessionId,
  };
}

export async function logIn(
  email: string,
  password: string,
): Promise<{ user: SessionUser; sessionId: string } | null> {
  await ensureTables();
  const s = sql();

  const rows = await s`
    SELECT id, email, password_hash, name FROM users WHERE email = ${email}
  `;

  if (rows.length === 0) return null;

  const row = rows[0] as Record<string, unknown>;
  const valid = await bcrypt.compare(password, String(row.password_hash));
  if (!valid) return null;

  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SEC * 1000);

  await s`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${sessionId}, ${Number(row.id)}, ${expiresAt.toISOString()})
  `;

  return {
    user: {
      id: Number(row.id),
      email: String(row.email),
      name: row.name ? String(row.name) : null,
    },
    sessionId,
  };
}

export async function logOut(request: Request): Promise<void> {
  const cookies = parseCookies(request.headers.get("cookie"));
  const sessionId = cookies[SESSION_COOKIE];
  if (!sessionId) return;

  await ensureTables();
  const s = sql();
  await s`DELETE FROM sessions WHERE id = ${sessionId}`;
}

/** Returns a Set-Cookie header for setting the session cookie. */
export function setSessionCookie(sessionId: string): string {
  return sessionCookieHeader(sessionId, SESSION_MAX_AGE_SEC);
}

/** Returns a Set-Cookie header for clearing the session cookie. */
export function clearSessionCookie(): string {
  return clearCookieHeader();
}
