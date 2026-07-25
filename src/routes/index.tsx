import { createFileRoute } from "@tanstack/react-router";
import { featuredCafes } from "~/data/cafes";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-cream via-cream to-tan px-6 pt-16 text-center">
        {/* Subtle decorative element */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-tan/30 blur-3xl" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <span className="inline-block rounded-full border border-caramel/40 px-4 py-1.5 font-display text-sm italic tracking-wide text-golden">
            A Curated Guide
          </span>
          <h1 className="mt-8 font-display text-4xl font-bold leading-tight tracking-tight text-espresso sm:text-5xl md:text-6xl lg:text-7xl">
            Discover Coffee
            <br />
            <span className="italic text-golden">Worth Traveling For</span>
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-espresso/70 sm:text-lg">
            Every cafe we list is hand-picked for exceptional coffee, beautiful
            interiors, and a genuine sense of place. No algorithms — just
            spaces worth savoring.
          </p>
          <a
            href="/discover"
            className="mt-10 inline-block rounded-full bg-espresso px-8 py-3.5 text-sm font-medium text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg"
          >
            Browse the Collection
          </a>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg
            className="h-5 w-5 text-caramel"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </section>

      {/* Featured Section */}
      <section id="featured" className="bg-cream px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <span className="text-sm font-medium uppercase tracking-widest text-caramel">
              Featured Cafes
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold text-espresso sm:text-4xl">
              Exceptional Spaces, Curated
            </h2>
            <p className="mx-auto mt-4 max-w-md text-espresso/60">
              From Brooklyn to Berlin — these are the cafes our editors can't
              stop thinking about.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCafes.map((cafe) => (
              <article
                key={cafe.id}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-tan bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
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
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-espresso">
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
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-tan bg-cream px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center gap-8 text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <a
                href="/"
                className="font-display text-xl font-semibold tracking-wide text-espresso"
              >
                MissBean
              </a>
              <p className="mt-2 text-sm text-espresso/50">
                A curated guide to exceptional coffee.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-espresso/60">
              <span className="font-medium text-espresso/40">Cities</span>
              <a href="#" className="hover:text-espresso transition-colors">
                New York
              </a>
              <a href="#" className="hover:text-espresso transition-colors">
                London
              </a>
              <a href="#" className="hover:text-espresso transition-colors">
                Tokyo
              </a>
              <a href="#" className="hover:text-espresso transition-colors">
                Paris
              </a>
              <a href="#" className="hover:text-espresso transition-colors">
                Copenhagen
              </a>
              <a href="#" className="hover:text-espresso transition-colors">
                Berlin
              </a>
              <span className="text-espresso/20">·</span>
              <a href="/membership" className="text-golden/60 hover:text-golden transition-colors font-medium">
                MissBean Coffee Club
              </a>
            </div>
          </div>
          <div className="mt-12 border-t border-tan/50 pt-6 text-center text-xs text-espresso/30">
            &copy; {new Date().getFullYear()} MissBean. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
