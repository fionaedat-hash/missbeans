import { useCallback, useEffect, useState } from "react";
import { useAuth } from "~/lib/authContext";
import { isFavorited, toggleFavorite } from "~/lib/favorites";
import { HeartIcon } from "~/components/icons";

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
  /** Optional extra class names (icon-only mode) */
  className?: string;
  /** When set, renders a full labeled pill (heart + label) */
  label?: string;
}

export function FavoriteButton({
  cafeId,
  cafeData,
  onAuthRequired,
  className = "",
  label,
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
  if (label) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle();
        }}
        className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-medium transition-all duration-300 active:scale-[0.985] ${
          favorited
            ? "bg-brown text-cream shadow-soft"
            : "bg-espresso text-cream shadow-soft hover:bg-brown"
        } ${animating ? "scale-[0.97]" : ""}`}
        aria-label={
          favorited ? "Remove from favorites" : label
        }
      >
        <HeartIcon
          className={`h-[18px] w-[18px] transition-all duration-200 ${
            favorited ? "fill-cream" : ""
          } ${animating ? "scale-125" : ""}`}
        />
        {favorited ? "Saved to Favorites" : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className={`inline-flex items-center justify-center transition-all duration-300 ${
        favorited ? "text-brown" : ""
      } ${animating ? "scale-125" : ""} ${className}`}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
    >
      <HeartIcon
        className={`h-5 w-5 transition-all duration-200 ${
          favorited ? "fill-brown stroke-brown" : ""
        }`}
      />
    </button>
  );
}
