import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Cafe } from "~/data/cafes";
import { FavoriteButton } from "~/components/FavoriteButton";
import { PremiumGate } from "~/components/PremiumGate";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MapPinIcon,
  PhoneIcon,
  SparkleIcon,
} from "~/components/icons";
import { haversineMeters, walkTimeLabel } from "~/lib/distance";

// ── Walking distance (client-side, quiet) ─────────────────

function useWalkLabel(cafeLat: number, cafeLng: number): string | null {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (cancelled) return;
        const m = haversineMeters(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          { lat: cafeLat, lng: cafeLng },
        );
        setLabel(walkTimeLabel(m));
      },
      () => {},
      { timeout: 8000, maximumAge: 300000 },
    );
    return () => {
      cancelled = true;
    };
  }, [cafeLat, cafeLng]);
  return label;
}

// ── Sub-components ────────────────────────────────────────

export function WhyYoullLoveIt({
  cafe,
  className = "",
}: {
  cafe: Cafe;
  className?: string;
}) {
  return (
    <div
      data-why-match
      className={`rounded-2xl bg-tan px-5 py-5 ${className}`}
    >
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-brown shadow-soft">
          <SparkleIcon className="h-4 w-4" />
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-espresso/60">
          Why you'll love it
        </span>
      </div>
      <p className="mt-3 font-display text-[17px] italic leading-relaxed text-espresso/85">
        {cafe.shortDescription}
      </p>
    </div>
  );
}

export function SpaceOfferings({
  offerings,
  className = "",
}: {
  offerings: string[];
  className?: string;
}) {
  return (
    <div className={className}>
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
        Space offerings
      </h4>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {offerings.map((o) => (
          <span
            key={o}
            className="rounded-full bg-sage px-3.5 py-1.5 text-xs font-medium text-espresso/75"
          >
            {o}
          </span>
        ))}
      </div>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
  external,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="group flex items-center gap-4 py-4 transition-colors hover:bg-tan/30"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tan/80 text-espresso/60 transition-colors group-hover:text-brown">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium uppercase tracking-[0.1em] text-taupe">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-sm text-espresso/90">
          {value}
        </span>
      </span>
      <span className="text-brown">
        {external ? (
          <ExternalLinkIcon className="h-4 w-4" />
        ) : (
          <ArrowRightIcon className="h-4 w-4" />
        )}
      </span>
    </a>
  );
}

// ── Main detail component ─────────────────────────────────

export function CafeDetail({ cafe }: { cafe: Cafe }) {
  const walkLabel = useWalkLabel(cafe.lat, cafe.lng);
  const walk = cafe.distance ?? walkLabel ?? "Short walk";

  // Category label from tags — honest, data-driven
  const category =
    cafe.tags.find((t) => /roast|specialty|espresso/i.test(t)) ??
    "Espresso Bar";

  // Space offerings derived from real curated data
  const offerings = [
    "Dine-in",
    ...(cafe.wifi !== "None" ? ["Good for Work"] : []),
    ...(cafe.seating ? [cafe.seating] : []),
    ...cafe.tags.slice(0, 3),
  ].slice(0, 6);

  const hourRows = cafe.hours
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((row) => {
      const m = row.match(/^([^0-9]+?)\s*(.+)$/);
      return m ? { days: m[1].trim(), time: m[2].trim() } : { days: row, time: "" };
    });

  const embedSrc = `https://maps.google.com/maps?q=${cafe.lat},${cafe.lng}&z=15&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${cafe.lat},${cafe.lng}`;

  return (
    <main className="min-h-dvh bg-cream pb-16">
      {/* ── Hero ── */}
      <div className="relative h-[48vh] min-h-[380px] w-full overflow-hidden">
        <img
          src={cafe.imageUrl.replace("w=800", "w=1400").replace("h=600", "h=900")}
          alt={cafe.name}
          className="h-full w-full object-cover"
        />
        {/* Soft warm overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-espresso/15 to-espresso/25" />

        {/* Back — top left */}
        <Link
          to="/discover"
          className="absolute left-4 top-[max(env(safe-area-inset-top),16px)] z-20 flex h-10 w-10 items-center justify-center rounded-full bg-cream/25 text-cream backdrop-blur-md transition-all duration-200 hover:bg-cream/35 active:scale-95"
          aria-label="Back to discovery"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>

        {/* Actions — top right */}
        <div className="absolute right-4 top-[max(env(safe-area-inset-top),16px)] z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
            }}
            aria-label="Share this café"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/25 text-cream backdrop-blur-md transition-all duration-200 hover:bg-cream/35 active:scale-95"
          >
            <ExternalLinkIcon className="h-[18px] w-[18px]" />
          </button>
          <FavoriteButton
            cafeId={cafe.id}
            cafeData={{
              cafeName: cafe.name,
              cafeNeighborhood: `${cafe.neighborhood}, ${cafe.city}`,
              cafeImage: cafe.imageUrl,
              cafeTags: cafe.tags,
            }}
            onAuthRequired={() => {
              window.location.href = "/signin";
            }}
            className="h-10 w-10 rounded-full bg-cream/90 text-espresso/60 shadow-soft hover:text-brown"
          />
        </div>

        {/* Badge + name + metadata overlaid */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-6">
          <div className="mx-auto max-w-4xl">
            <span className="inline-block rounded-full bg-cream/95 px-3 py-1 text-xs font-medium text-espresso shadow-soft backdrop-blur-sm">
              Top Match ✨
            </span>
            <h1 className="mt-3 font-display text-[34px] font-semibold leading-[1.08] text-cream sm:text-5xl">
              {cafe.name}
            </h1>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-cream/85">
              <span>{category}</span>
              <span className="text-cream/50">·</span>
              <span>{walk}</span>
              <span className="text-cream/50">·</span>
              <span>
                {cafe.neighborhood}, {cafe.city}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="mx-auto max-w-4xl px-5 pt-6">
        <WhyYoullLoveIt cafe={cafe} />

        {/* ── Contact rows — thin separators ── */}
        {(cafe.phone || cafe.website) && (
          <div className="mt-6 divide-y divide-border/60 border-y border-border/60">
            {cafe.phone && (
              <ContactRow
                icon={<PhoneIcon className="h-[18px] w-[18px]" />}
                label="Phone"
                value={cafe.phone}
                href={`tel:${cafe.phone.replace(/[^+\d]/g, "")}`}
              />
            )}
            {cafe.website && (
              <ContactRow
                icon={<GlobeIcon className="h-[18px] w-[18px]" />}
                label="Menu & Website"
                value={cafe.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                href={cafe.website}
                external
              />
            )}
          </div>
        )}

        {/* ── Space offerings ── */}
        <SpaceOfferings offerings={offerings} className="mt-6" />

        {/* ── Hours + Map — clean two columns ── */}
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Hours */}
          <div>
            <h4 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
              <ClockIcon className="h-4 w-4" />
              Opening hours
            </h4>
            <div className="mt-3 space-y-2">
              {hourRows.map((row, i) => (
                <div
                  key={i}
                  className="flex items-baseline justify-between gap-3 text-sm"
                >
                  <span className="text-espresso/80">{row.days}</span>
                  <span className="text-taupe">{row.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Map preview */}
          <div>
            <h4 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
              <MapPinIcon className="h-4 w-4" />
              On the map
            </h4>
            <div className="mt-3 overflow-hidden rounded-2xl border border-border/60 shadow-soft">
              <iframe
                src={embedSrc}
                title={`Map showing ${cafe.name}`}
                loading="lazy"
                className="h-36 w-full border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-sm font-medium text-brown transition-colors hover:text-espresso"
            >
              Get Directions
              <ArrowRightIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* ── Editorial story (premium-gated) ── */}
        <div className="mt-10 border-t border-border/60 pt-7">
          <h4 className="font-display text-xl font-semibold text-espresso">
            The story
          </h4>
          {cafe.isPremium ? (
            <PremiumGate
              isPremium={false}
              preview={
                <p className="mt-3 font-display text-[15px] italic leading-relaxed text-espresso/60">
                  {cafe.longDescription.split("\n\n")[0].slice(0, 180)}…
                </p>
              }
            >
              <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-espresso/70">
                {cafe.longDescription.split("\n\n").map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </PremiumGate>
          ) : (
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-espresso/70">
              {cafe.longDescription.split("\n\n").map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
        </div>

        {/* ── CTAs ── */}
        <div className="mt-9 space-y-2.5">
          <FavoriteButton
            cafeId={cafe.id}
            cafeData={{
              cafeName: cafe.name,
              cafeNeighborhood: `${cafe.neighborhood}, ${cafe.city}`,
              cafeImage: cafe.imageUrl,
              cafeTags: cafe.tags,
            }}
            onAuthRequired={() => {
              window.location.href = "/signin";
            }}
            label="Save to Favorites"
          />
          <button
            type="button"
            onClick={() =>
              document
                .querySelector('[data-why-match]')
                ?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
            className="w-full rounded-full bg-tan/80 px-6 py-3.5 text-sm font-medium text-espresso/80 transition-all duration-200 hover:bg-tan active:scale-[0.985]"
          >
            ✦ Why it's a match
          </button>
        </div>

        {/* Back to discovery */}
        <Link
          to="/discover"
          className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-taupe transition-colors hover:text-espresso"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to discovery
        </Link>
      </div>
    </main>
  );
}
