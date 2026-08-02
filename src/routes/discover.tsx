import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { cafes } from "~/data/cafes";
import { FavoriteButton } from "~/components/FavoriteButton";

export const Route = createFileRoute("/discover")({
  component: Discover,
});

function Discover() {
  const navigate = useNavigate();

  return (
    <>
      {/* Hero Header */}
      <section className="bg-cream px-6 pt-24 pb-16 sm:pt-32 sm:pb-20">
        <div className="mx-auto max-w-7xl text-center">
          <span className="inline-block rounded-full border border-caramel/40 px-4 py-1.5 font-display text-sm italic tracking-wide text-golden">
            The Collection
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-espresso sm:text-5xl md:text-6xl">
            Every Cafe We Love,
            <br />
            <span className="italic text-golden">All in One Place</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-espresso/60 sm:text-lg">
            Seven extraordinary spaces across five cities. Each one visited,
            photographed, and written up by our editors — because great coffee
            deserves a great story.
          </p>
        </div>
      </section>

      {/* Cafe Grid */}
      <section className="bg-cream px-6 pb-24 sm:pb-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {cafes.map((cafe) => (
              <div key={cafe.id} className="relative group/card">
                <Link
                  to="/cafes/$cafeId"
                  params={{ cafeId: cafe.id }}
                  className="group block overflow-hidden rounded-3xl border border-tan bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden relative">
                    <img
                      src={cafe.imageUrl}
                      alt={cafe.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {cafe.isPremium && (
                      <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                        </svg>
                        Member Exclusive
                      </span>
                    )}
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
                {/* Favorite button — positioned top-right of card */}
                <div className="absolute top-3 right-3 z-10">
                  <FavoriteButton
                    cafeId={cafe.id}
                    cafeData={{
                      cafeName: cafe.name,
                      cafeNeighborhood: `${cafe.neighborhood}, ${cafe.city}`,
                      cafeImage: cafe.imageUrl,
                      cafeTags: cafe.tags,
                    }}
                    onAuthRequired={() => navigate({ to: "/signin" })}
                    className="rounded-full bg-white/80 p-2 shadow-sm backdrop-blur-sm hover:bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
