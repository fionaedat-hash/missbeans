import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "~/lib/authContext";
import { cafes } from "~/data/cafes";

export const Route = createFileRoute("/saved")({
  component: Saved,
});

function Saved() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate({ to: "/signin" });
    }
  }, [user, authLoading, navigate]);

  // Fetch favorites
  useEffect(() => {
    if (!user) return;

    async function load() {
      try {
        const res = await fetch("/api/favorites/list");
        if (res.ok) {
          const data = (await res.json()) as { favorites: string[] };
          setFavoriteIds(data.favorites);
        }
      } catch {
        // Silently fail
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-cream">
        <p className="text-espresso/40">Loading…</p>
      </div>
    );
  }

  const favoriteCafes = cafes.filter((c) => favoriteIds.includes(c.id));
  const displayName = user.displayName ?? user.email?.split("@")[0];

  return (
    <main className="bg-cream min-h-dvh">
      {/* Header */}
      <section className="bg-cream px-6 pt-24 pb-12 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-7xl">
          <span className="inline-block rounded-full border border-caramel/40 px-4 py-1.5 font-display text-sm italic tracking-wide text-golden">
            Your Collection
          </span>
          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-espresso sm:text-4xl md:text-5xl">
            Your Saved Cafes
          </h1>
          <p className="mt-3 text-espresso/60">
            Welcome back, {displayName}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="bg-cream px-6 pb-24 sm:pb-32">
        <div className="mx-auto max-w-7xl">
          {loading ? (
            <p className="text-center text-espresso/40 py-20">
              Loading your favorites…
            </p>
          ) : favoriteCafes.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {favoriteCafes.map((cafe) => (
                <Link
                  key={cafe.id}
                  to="/cafes/$cafeId"
                  params={{ cafeId: cafe.id }}
                  className="group block overflow-hidden rounded-3xl border border-tan bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={cafe.imageUrl}
                      alt={cafe.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-medium uppercase tracking-wider text-caramel">
                      {cafe.neighborhood}, {cafe.city}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-espresso group-hover:text-golden transition-colors">
                      {cafe.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-espresso/60 line-clamp-2">
                      {cafe.shortDescription}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {cafe.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-tan/40 px-2.5 py-1 text-xs font-medium text-espresso/70"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-6">
        <svg
          className="h-16 w-16 text-tan"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={1}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
          />
        </svg>
      </div>
      <h3 className="font-display text-xl font-semibold text-espresso/60">
        No saved cafes yet
      </h3>
      <p className="mt-3 max-w-sm text-sm text-espresso/40">
        You haven&apos;t saved any cafes yet. Start exploring the collection
        and tap the heart to save your favorites.
      </p>
      <Link
        to="/discover"
        className="mt-8 inline-block rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg"
      >
        Start Exploring →
      </Link>
    </div>
  );
}
