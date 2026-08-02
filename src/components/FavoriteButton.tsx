import { useState, useCallback, useEffect } from "react";
import { useAuth } from "~/lib/authContext";
import { toggleFavorite, isFavorited } from "~/lib/favorites";

// ─── Types ─────────────────────────────────────────────────

export interface CafeFavoriteData {
  cafeName: string;
  cafeNeighborhood: string;
  cafeImage: string;
  cafeTags: string[];
}

interface FavoriteButtonProps {
  cafeId: string;
  /** Cafe data needed for Firestore storage when favoriting */
  cafeData?: CafeFavoriteData;
  /** Called when the user isn't logged in — parent should navigate */
  onAuthRequired?: () => void;
  /** Optional extra class names */
  className?: string;
}

// ─── Component ─────────────────────────────────────────────

export function FavoriteButton({
  cafeId,
  cafeData,
  onAuthRequired,
  className = "",
}: FavoriteButtonProps) {
  const { user } = useAuth();
  const [favorited, setFavorited] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [pending, setPending] = useState(false);

  // Check favorite status on mount / user change
  useEffect(() => {
    if (!user) {
      setFavorited(false);
      return;
    }

    let cancelled = false;

    isFavorited(user.uid, cafeId).then((result) => {
      if (cancelled) return;
      setFavorited(result);
    });

    return () => {
      cancelled = true;
    };
  }, [user, cafeId]);

  // ── Toggle handler ──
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

    try {
      const result = await toggleFavorite(user.uid, {
        cafeId,
        cafeName: cafeData?.cafeName ?? "",
        cafeNeighborhood: cafeData?.cafeNeighborhood ?? "",
        cafeImage: cafeData?.cafeImage ?? "",
        cafeTags: cafeData?.cafeTags ?? [],
      });

      // Sync with server result
      setFavorited(result);
    } catch {
      // Revert on error
      setFavorited(wasFavorited);
    } finally {
      setPending(false);
      setTimeout(() => setAnimating(false), 400);
    }
  }, [user, cafeId, cafeData, favorited, pending, onAuthRequired]);

  // ── Render ──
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
