import { useEffect, useState, useCallback } from "react";
import type { SessionUser } from "~/lib/auth";

interface AuthState {
  user: SessionUser | null;
  loading: boolean;
  refetch: () => Promise<void>;
}

let cachedUser: SessionUser | null = null;
let fetchPromise: Promise<SessionUser | null> | null = null;

async function fetchMe(): Promise<SessionUser | null> {
  try {
    const res = await fetch("/api/auth/me");
    if (!res.ok) return null;
    const data = (await res.json()) as { user: SessionUser | null };
    return data.user ?? null;
  } catch {
    return null;
  }
}

/**
 * Fetch the current user on mount. Uses a shared cache so multiple
 * components calling useAuth() in the same render don't duplicate requests.
 */
export function useAuth(): AuthState {
  const [user, setUser] = useState<SessionUser | null>(cachedUser);
  const [loading, setLoading] = useState(!cachedUser);

  const refetch = useCallback(async () => {
    setLoading(true);
    const u = await fetchMe();
    cachedUser = u;
    setUser(u);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (cachedUser) {
      setUser(cachedUser);
      setLoading(false);
      return;
    }

    if (!fetchPromise) {
      fetchPromise = fetchMe();
    }

    let cancelled = false;

    fetchPromise.then((u) => {
      if (cancelled) return;
      cachedUser = u;
      setUser(u);
      setLoading(false);
      fetchPromise = null;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { user, loading, refetch };
}
