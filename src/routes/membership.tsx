import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/membership")({
  component: Membership,
});

const benefits = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />
      </svg>
    ),
    title: "Curated City Guides",
    description:
      "In-depth neighborhood walking guides with hidden gems, best times to visit, and local insights you won't find anywhere else.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
      </svg>
    ),
    title: "Member-Only Cafes",
    description:
      "Access an exclusive collection of private, invite-only, and hidden spaces curated by our editors — spaces that don't appear on the public map.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    title: "Early Access to New Openings",
    description:
      "Be the first to know when a remarkable new cafe opens. Members get 48-hour early access to every new listing before it goes public.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
      </svg>
    ),
    title: "Ad-Free Experience",
    description:
      "Browse the entire collection without distractions. No banners, no sponsored placements — just beautiful cafes and great writing.",
  },
];

function Membership() {
  return (
    <main className="bg-cream">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream via-cream to-tan px-6 pt-24 pb-20 sm:pt-36 sm:pb-28">
        {/* Subtle decorative element */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 right-0 h-96 w-96 translate-x-1/3 rounded-full bg-golden/5 blur-3xl" />
          <div className="absolute -bottom-24 left-0 h-80 w-80 -translate-x-1/3 rounded-full bg-caramel/10 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-golden/30 bg-golden/5 px-4 py-1.5 font-display text-sm italic tracking-wide text-golden">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
            </svg>
            MissBean Coffee Club
          </span>
          <h1 className="mt-8 font-display text-4xl font-bold leading-tight tracking-tight text-espresso sm:text-5xl md:text-6xl">
            Join the
            <br />
            <span className="italic text-golden">Inner Circle</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-espresso/60 sm:text-lg">
            The MissBean Coffee Club is a private membership for those who believe
            great coffee deserves great storytelling. Unlock exclusive cafes,
            curated city guides, and early access to every new discovery.
          </p>
          {/* CTA: Stripe payment link placeholder — replace the href when Stripe is connected */}
          <a
            href="#"
            className="mt-10 inline-block rounded-full bg-espresso px-10 py-3.5 text-base font-semibold text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg hover:shadow-espresso/20"
          >
            Join the Club
          </a>
          <p className="mt-4 text-xs text-espresso/30">
            Secure payment powered by Stripe · Cancel anytime
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-cream px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <span className="text-sm font-medium uppercase tracking-widest text-caramel">
              Member Benefits
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold text-espresso sm:text-4xl">
              Everything You&apos;ll Unlock
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="group rounded-3xl border border-tan bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 inline-flex rounded-xl bg-golden/10 p-3 text-golden">
                  {benefit.icon}
                </div>
                <h3 className="font-display text-xl font-semibold text-espresso">
                  {benefit.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-espresso/60">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="bg-cream px-6 pb-24 sm:pb-32">
        <div className="mx-auto max-w-lg">
          <div className="relative overflow-hidden rounded-3xl border border-golden/20 bg-white shadow-lg">
            {/* Accent bar at top */}
            <div className="h-1.5 w-full bg-gradient-to-r from-golden via-caramel to-golden" />

            <div className="p-10 text-center">
              <span className="text-sm font-medium uppercase tracking-widest text-caramel">
                Annual Plan
              </span>
              <div className="mt-4 flex items-baseline justify-center gap-2">
                <span className="font-display text-5xl font-bold text-espresso">
                  $5
                </span>
                <span className="text-lg text-espresso/50">/month</span>
              </div>
              <p className="mt-2 text-sm text-espresso/40">
                Billed annually — $60/year
              </p>

              <div className="mt-8 space-y-3 text-left">
                {[
                  "Full access to all member-only cafes",
                  "Curated city guides & neighborhood walks",
                  "48-hour early access to new listings",
                  "Ad-free browsing across the entire site",
                  "Cancel anytime — keep access until period ends",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <svg
                      className="mt-0.5 h-4 w-4 flex-shrink-0 text-golden"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m4.5 12.75 6 6 9-13.5"
                      />
                    </svg>
                    <span className="text-sm text-espresso/70">{item}</span>
                  </div>
                ))}
              </div>

              {/* Monthly option */}
              <div className="mt-8 border-t border-tan pt-6">
                <div className="flex items-baseline justify-center gap-1.5">
                  <span className="font-display text-2xl font-semibold text-espresso">
                    $7
                  </span>
                  <span className="text-sm text-espresso/50">/month</span>
                </div>
                <p className="mt-1 text-xs text-espresso/30">
                  Monthly billing · Cancel anytime
                </p>
              </div>

              {/* CTA: Stripe payment link placeholder — replace the href when Stripe is connected */}
              <a
                href="#"
                className="mt-8 inline-block w-full rounded-full bg-espresso px-8 py-3.5 text-base font-semibold text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg hover:shadow-espresso/20"
              >
                Join the Club
              </a>

              <p className="mt-4 text-xs text-espresso/25">
                All payments are secure and encrypted. You can cancel your
                membership at any time from your account settings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial / Social Proof */}
      <section className="border-t border-tan bg-tan-light/30 px-6 py-20 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-display text-xl italic leading-relaxed text-espresso/60 sm:text-2xl">
            &ldquo;The MissBean Coffee Club has completely changed how I
            discover cafes when I travel. It&apos;s like having a local friend
            in every city.&rdquo;
          </p>
          <p className="mt-4 text-sm font-medium text-espresso/40">
            — Sarah K., member since 2026
          </p>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-cream px-6 py-20 text-center sm:py-28">
        <h2 className="font-display text-3xl font-semibold text-espresso sm:text-4xl">
          Ready to go deeper?
        </h2>
        <p className="mx-auto mt-4 max-w-md text-espresso/50">
          Join a community of coffee lovers who believe the best discoveries
          are worth seeking out.
        </p>
        {/* CTA: Stripe payment link placeholder — replace the href when Stripe is connected */}
        <a
          href="#"
          className="mt-8 inline-block rounded-full bg-espresso px-10 py-3.5 text-base font-semibold text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg hover:shadow-espresso/20"
        >
          Join the Club — $7/month
        </a>
        <div className="mt-10">
          <Link
            to="/"
            className="text-sm font-medium text-espresso/40 transition-colors hover:text-espresso/70"
          >
            ← Back to MissBean
          </Link>
        </div>
      </section>
    </main>
  );
}
