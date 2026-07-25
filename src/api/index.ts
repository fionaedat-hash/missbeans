/**
 * Custom API route handler for MissBean.
 *
 * TanStack Start v1 doesn't yet export createAPIFileRoute in the installed
 * version, so we handle API routes directly in the server. This module
 * exports a fetch-like handler that matches /api/* paths and delegates to
 * the appropriate route function.
 */

import { signUp, logIn, logOut, getUserFromRequest, setSessionCookie, clearSessionCookie } from "~/lib/auth";
import { sql } from "~/db";
import { ensureTables } from "~/db/schema";

export async function handleApiRequest(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (!pathname.startsWith("/api/")) return null;

  const method = request.method.toUpperCase();

  // ── Auth routes ──────────────────────────────────────

  if (pathname === "/api/auth/signup" && method === "POST") {
    return handleSignup(request);
  }
  if (pathname === "/api/auth/login" && method === "POST") {
    return handleLogin(request);
  }
  if (pathname === "/api/auth/logout" && method === "POST") {
    return handleLogout(request);
  }
  if (pathname === "/api/auth/me" && method === "GET") {
    return handleMe(request);
  }

  // ── Favorites routes ─────────────────────────────────

  if (pathname === "/api/favorites/toggle" && method === "POST") {
    return handleToggleFavorite(request);
  }
  if (pathname === "/api/favorites/list" && method === "GET") {
    return handleListFavorites(request);
  }

  // ── Premium membership route ──────────────────────────

  if (pathname === "/api/user/premium" && method === "GET") {
    return handlePremiumCheck(request);
  }

  // Not an API route we handle
  return null;
}

// ── Handlers ───────────────────────────────────────────

async function handleSignup(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { email?: string; password?: string; name?: string };
    const { email, password, name } = body;

    if (!email || !password) {
      return json({ error: "Email and password are required" }, 400);
    }
    if (typeof email !== "string" || !email.includes("@")) {
      return json({ error: "A valid email is required" }, 400);
    }
    if (typeof password !== "string" || password.length < 6) {
      return json({ error: "Password must be at least 6 characters" }, 400);
    }

    const { user, sessionId } = await signUp(email.trim().toLowerCase(), password, name?.trim());

    return json({ user }, 201, { "Set-Cookie": setSessionCookie(sessionId) });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    if (message.includes("duplicate key") || message.includes("unique")) {
      return json({ error: "An account with this email already exists" }, 409);
    }
    return json({ error: message }, 500);
  }
}

async function handleLogin(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const { email, password } = body;

    if (!email || !password) {
      return json({ error: "Email and password are required" }, 400);
    }

    const result = await logIn(email.trim().toLowerCase(), password);
    if (!result) {
      return json({ error: "Invalid email or password" }, 401);
    }

    return json({ user: result.user }, 200, { "Set-Cookie": setSessionCookie(result.sessionId) });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return json({ error: message }, 500);
  }
}

async function handleLogout(request: Request): Promise<Response> {
  try {
    await logOut(request);
  } catch {
    // Even if DB is down, clear the cookie
  }
  return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
}

async function handleMe(request: Request): Promise<Response> {
  try {
    const user = await getUserFromRequest(request);
    return json({ user });
  } catch {
    return json({ user: null });
  }
}

async function handleToggleFavorite(request: Request): Promise<Response> {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return json({ error: "Not authenticated" }, 401);
    }

    const body = (await request.json()) as { cafe_id?: string };
    const { cafe_id } = body;
    if (!cafe_id || typeof cafe_id !== "string") {
      return json({ error: "cafe_id is required" }, 400);
    }

    await ensureTables();
    const s = sql();

    const existing = await s`
      SELECT 1 FROM favorites
      WHERE user_id = ${user.id} AND cafe_id = ${cafe_id}
    `;

    let favorited: boolean;
    if (existing.length > 0) {
      await s`DELETE FROM favorites WHERE user_id = ${user.id} AND cafe_id = ${cafe_id}`;
      favorited = false;
    } else {
      await s`INSERT INTO favorites (user_id, cafe_id) VALUES (${user.id}, ${cafe_id})`;
      favorited = true;
    }

    return json({ favorited });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return json({ error: message }, 500);
  }
}

async function handleListFavorites(request: Request): Promise<Response> {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return json({ error: "Not authenticated" }, 401);
    }

    await ensureTables();
    const s = sql();

    const rows = await s`
      SELECT cafe_id FROM favorites
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
    `;

    const favorites = rows.map((r: Record<string, unknown>) => r.cafe_id as string);
    return json({ favorites });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    return json({ error: message }, 500);
  }
}

async function handlePremiumCheck(request: Request): Promise<Response> {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return json({ premium: false });
    }

    await ensureTables();
    const s = sql();

    const rows = await s`
      SELECT status FROM subscriptions
      WHERE user_id = ${user.id}
        AND status = 'active'
        AND (current_period_end IS NULL OR current_period_end > NOW())
      LIMIT 1
    `;

    const premium = rows.length > 0;
    return json({ premium });
  } catch {
    // If DB is unavailable, default to false
    return json({ premium: false });
  }
}

// ── Helpers ────────────────────────────────────────────

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}
