import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { cafes } from "~/data/cafes";
import { FavoriteButton } from "~/components/FavoriteButton";
import { PremiumGate } from "~/components/PremiumGate";

export const Route = createFileRoute("/cafes/$cafeId")({
  loader: async ({ params }) => {
    const cafe = cafes.find((c) => c.id === params.cafeId);
    if (!cafe) throw notFound();
    return { cafe };
  },
  head: ({ loaderData }) => {
    const cafe = loaderData?.cafe;
    if (!cafe) return {};
    return {
      meta: [
        { title: `${cafe.name} — MissBean` },
        {
          name: "description",
          content: cafe.shortDescription,
        },
        { property: "og:title", content: `${cafe.name} — MissBean` },
        {
          property: "og:description",
          content: cafe.shortDescription,
        },
        { property: "og:image", content: cafe.imageUrl },
      ],
    };
  },
  component: CafeDetail,
});

function ShareIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z"
      />
    </svg>
  );
}

function BackArrow() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
      />
    </svg>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium uppercase tracking-wider text-caramel">
        {label}
      </span>
      <span className="text-sm text-espresso/80">{value}</span>
    </div>
  );
}

function CafeDetail() {
  const { cafe } = Route.useLoaderData();
  const navigate = useNavigate();

  return (
    <main className="bg-cream">
      {/* Hero Image */}
      <div className="relative h-[50vh] max-h-[600px] min-h-[380px] w-full sm:h-[60vh]">
        <img
          src={cafe.imageUrl.replace("w=800", "w=1400").replace("h=600", "h=900")}
          alt={cafe.name}
          className="h-full w-full object-cover"
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-espresso/20 to-transparent" />
        {/* Back link — top left */}
        <Link
          to="/discover"
          className="absolute top-6 left-6 z-20 flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/30"
        >
          <BackArrow />
          <span className="hidden sm:inline">Back to Collection</span>
          <span className="sm:hidden">Back</span>
        </Link>
        {/* Action buttons — top right */}
        <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
          <FavoriteButton
            cafeId={cafe.id}
            cafeData={{
              cafeName: cafe.name,
              cafeNeighborhood: `${cafe.neighborhood}, ${cafe.city}`,
              cafeImage: cafe.imageUrl,
              cafeTags: cafe.tags,
            }}
            onAuthRequired={() => navigate({ to: "/signin" })}
            className="rounded-full bg-white/20 px-3 py-2 text-white backdrop-blur-md transition-colors hover:bg-white/30"
          />
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/30"
            onClick={() => {
              navigator.clipboard
                ?.writeText(window.location.href)
                .catch(() => {});
            }}
            aria-label="Share this page"
          >
            <ShareIcon />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
        {/* Cafe name overlaid */}
        <div className="absolute bottom-0 left-0 z-10 w-full p-6 sm:p-10">
          <div className="mx-auto max-w-4xl">
            <p className="font-medium text-white/80 text-sm uppercase tracking-wider">
              {cafe.neighborhood}, {cafe.city}
            </p>
            <div className="mt-2 flex items-center gap-4">
              <h1 className="font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl">
                {cafe.name}
              </h1>
              {cafe.isPremium && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-golden/40 bg-golden/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  Member Exclusive
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
        {/* Tags */}
        <div className="mb-10 flex flex-wrap gap-2">
          {cafe.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-tan/50 px-3 py-1.5 text-sm font-medium text-espresso/70"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Editorial Description */}
        <div className="max-w-2xl">
          <p className="font-display text-xl leading-relaxed text-espresso/80 italic sm:text-2xl">
            &ldquo;{cafe.shortDescription}&rdquo;
          </p>
          {cafe.isPremium ? (
            <PremiumGate
              isPremium={false}
              preview={
                <div className="mt-8 space-y-5 text-base leading-relaxed text-espresso/70 sm:text-lg">
                  <p>{cafe.longDescription.split("\n\n")[0].slice(0, 200)}&hellip;</p>
                </div>
              }
            >
              <div className="mt-8 space-y-5 text-base leading-relaxed text-espresso/70 sm:text-lg">
                {cafe.longDescription
                  .split("\n\n")
                  .map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
              </div>
            </PremiumGate>
          ) : (
            <div className="mt-8 space-y-5 text-base leading-relaxed text-espresso/70 sm:text-lg">
              {cafe.longDescription
                .split("\n\n")
                .map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="mt-16 border-t border-tan pt-12">
          <h2 className="font-display text-2xl font-semibold text-espresso">
            The Details
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-8 sm:grid-cols-4">
            <DetailItem label="Hours" value={cafe.hours} />
            <DetailItem label="WiFi" value={cafe.wifi} />
            <DetailItem label="Seating" value={cafe.seating} />
            <DetailItem label="Roast Style" value={cafe.roastStyle} />
          </div>
        </div>

        {/* Bottom nav */}
        <div className="mt-16 border-t border-tan pt-8">
          <Link
            to="/discover"
            className="inline-flex items-center gap-2 text-sm font-medium text-espresso/60 transition-colors hover:text-espresso"
          >
            <BackArrow />
            Back to all cafes
          </Link>
        </div>
      </div>
    </main>
  );
}
