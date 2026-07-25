import { useState, useCallback, useEffect } from "react";
import { useAuth } from "~/lib/useAuth";

interface FavoriteButtonProps {
  cafeId: string;
  /** Called when the user isn't logged in — parent should navigate */
  onAuthRequired?: () => void;
  /** Optional extra class names */
  className?: string;
}

/**
 * A subtle heart toggle button for favoriting a cafe.
 *
 * Uses a shared in-memory cache of favorite IDs per user, keyed by user.id.
 * On mount it fetches the full favorites list once, then keeps state in sync.
 */
const favoritesCache = new Map<number, Set<string>>();
const fetchPromises = new Map<number, Promise<void>>();

async function ensureFavoritesLoaded(userId: number): Promise<Set<string>> {
  if (favoritesCache.has(userId)) {
    return favoritesCache.get(userId)!;
  }

  if (!fetchPromises.has(userId)) {
    const promise = fetch("/api/favorites/list")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json() as Promise<{ favorites: string[] }>;
      })
      .then((data) => {
        favoritesCache.set(userId, new Set(data.favorites));
      })
      .catch(() => {
        favoritesCache.set(userId, new Set());
      });

    fetchPromises.set(userId, promise);
  }

  await fetchPromises.get(userId)!;
  return favoritesCache.get(userId)!;
}

export function FavoriteButton({
  cafeId,
  onAuthRequired,
  className = "",
}: FavoriteButtonProps) {
  const { user } = useAuth();
  const [favorited, setFavorited] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [pending, setPending] = useState(false);

  // Check favorite status when user or cafeId changes
  useEffect(() => {
    if (!user) {
      setFavorited(false);
      return;
    }

    let cancelled = false;
    ensureFavoritesLoaded(user.id).then((favs) => {
      if (cancelled) return;
      setFavorited(favs.has(cafeId));
    });

    return () => {
      cancelled = true;
    };
  }, [user, cafeId]);

  const toggle = useCallback(async () => {
    if (!user) {
      onAuthRequired?.();
      return;
    }

    if (pending) return;
    setPending(true);
    setAnimating(true);

    // Optimistic update
    const wasFavorited = favorited;
    setFavorited(!wasFavorited);

    // Update cache optimistically
    const favs = favoritesCache.get(user.id) ?? new Set();
    if (wasFavorited) favs.delete(cafeId);
    else favs.add(cafeId);
    favoritesCache.set(user.id, favs);

    try {
      const res = await fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cafe_id: cafeId }),
      });

      if (!res.ok) {
        // Revert
        const favs2 = favoritesCache.get(user.id) ?? new Set();
        if (wasFavorited) favs2.add(cafeId);
        else favs2.delete(cafeId);
        favoritesCache.set(user.id, favs2);
        setFavorited(wasFavorited);
      }
    } catch {
      // Revert on error
      const favs2 = favoritesCache.get(user.id) ?? new Set();
      if (wasFavorited) favs2.add(cafeId);
      else favs2.delete(cafeId);
      favoritesCache.set(user.id, favs2);
      setFavorited(wasFavorited);
    } finally {
      setPending(false);
      setTimeout(() => setAnimating(false), 400);
    }
  }, [user, cafeId, favorited, pending, onAuthRequired]);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className={`inline-flex items-center justify-center rounded-full transition-all duration-300 ${
        favorited
          ? "text-red-400 hover:text-red-500"
          : "text-espresso/30 hover:text-red-400"
      } ${animating ? "scale-125" : ""} ${className}`}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
    >
      <svg
        className="h-5 w-5 transition-all duration-300"
        fill={favorited ? "currentColor" : "none"}
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
        />
      </svg>
    </button>
  );
}
