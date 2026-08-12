import { useCallback, useEffect, useRef, useState } from "react";
import { generateAISummary, type PlaceSummaryOutput } from "~/lib/aiSummary";
import { FavoriteButton } from "~/components/FavoriteButton";
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  GlobeIcon,
  PhoneIcon,
  SparkleIcon,
} from "~/components/icons";
import { cafeCategory } from "~/lib/reason";
import { walkTimeLabel } from "~/lib/distance";

// ── Types ─────────────────────────────────────────────────

export interface PlaceCafe {
  placeId: string;
  name: string;
  vicinity: string;
  rating?: number;
  userRatingsTotal?: number;
  priceLevel?: number;
  types?: string[];
  photoUrls: string[];
  lat: number;
  lng: number;
  openNow?: boolean;
  phone?: string;
  website?: string;
}

interface CafeDetailSheetProps {
  cafe: PlaceCafe | null;
  onClose: () => void;
  onAuthRequired?: () => void;
  /** Walking distance in meters from the user (optional). */
  walkMeters?: number;
}

// ── Space offering pills (derived from real data) ─────────

function spaceOfferings(
  cafe: PlaceCafe,
  tags: string[],
): string[] {
  const set = new Set<string>(["Dine-in"]);
  const types = cafe.types ?? [];
  const t = (k: string) => types.some((x) => x.toLowerCase().includes(k));

  if (tags.includes("Remote Work") || cafe.rating && cafe.rating >= 4.2) {
    set.add("Good for Work");
  }
  if (tags.includes("Pastries") || t("bakery") || t("breakfast")) {
    set.add("Breakfast");
  }
  if (tags.includes("Outdoor Seating") || t("outdoor") || t("terrace")) {
    set.add("Outdoor Seating");
  }
  if (tags.includes("Quiet")) {
    set.add("Quiet");
  }
  if (tags.includes("Espresso") || t("coffee_shop")) {
    set.add("Espresso Bar");
  }
  return [...set];
}

// ── Component ─────────────────────────────────────────────

export function CafeDetailSheet({
  cafe,
  onClose,
  onAuthRequired,
  walkMeters,
}: CafeDetailSheetProps) {
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [summaryData, setSummaryData] = useState<PlaceSummaryOutput | null>(
    null,
  );
  const [summaryLoading, setSummaryLoading] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reasonRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number>(0);
  const currentY = useRef<number>(0);
  const dragging = useRef(false);

  // Animate in/out when cafe changes
  useEffect(() => {
    if (cafe) {
      setSummaryData(null);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });

      // Fetch AI summary
      setSummaryLoading(true);
      generateAISummary({
        data: {
          name: cafe.name,
          types: cafe.types,
          rating: cafe.rating,
          userRatingsTotal: cafe.userRatingsTotal,
          priceLevel: cafe.priceLevel,
          photosCount: cafe.photoUrls.length,
          hasOutdoorSeating: (cafe.types ?? []).some(
            (t) => t === "park" || t.includes("outdoor"),
          ),
        },
      })
        .then((result) => {
          setSummaryData(result);
        })
        .catch(() => {
          // Fallback summary if server function fails
          setSummaryData({
            summary: `${cafe.name} is a welcoming spot that brings warmth and good coffee to the neighborhood — the kind of place you'll want to return to again and again.`,
            tags: [],
          });
        })
        .finally(() => setSummaryLoading(false));
    } else {
      setAnimating(true);
      setVisible(false);
      const timer = setTimeout(() => {
        setAnimating(false);
        setSummaryData(null);
      }, 430);
      return () => clearTimeout(timer);
    }
  }, [cafe?.placeId]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  // ── Touch/drag to dismiss ──
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
    dragging.current = true;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!dragging.current || !sheetRef.current) return;
    currentY.current = e.touches[0].clientY;
    const delta = currentY.current - startY.current;
    if (delta > 0) {
      sheetRef.current.style.transform = `translateY(${delta * 0.6}px)`;
      sheetRef.current.style.transition = "none";
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!dragging.current || !sheetRef.current) return;
    dragging.current = false;
    const delta = currentY.current - startY.current;
    if (delta > 90) {
      handleClose();
    }
    sheetRef.current.style.transform = "";
    sheetRef.current.style.transition = "";
  }, [handleClose]);

  if (!cafe && !animating) return null;

  const displayCafe = cafe;
  const directionsUrl = displayCafe
    ? `https://www.google.com/maps/dir/?api=1&destination=${displayCafe.lat},${displayCafe.lng}`
    : "#";
  const tags = summaryData?.tags ?? [];
  const offerings = displayCafe ? spaceOfferings(displayCafe, tags) : [];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-colors duration-400 ${
          visible ? "bg-espresso/15" : "bg-espresso/0"
        }`}
        onClick={handleClose}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`fixed bottom-0 left-0 right-0 z-50 flex flex-col rounded-t-[30px] bg-[#FFFDFB] shadow-sheet motion-sheet ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ maxHeight: "80vh" }}
      >
        {/* Drag handle */}
        <div className="flex shrink-0 justify-center pb-1 pt-3">
          <div className="h-1 w-10 rounded-full bg-border" />
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-espresso/40 shadow-soft backdrop-blur-sm transition-colors hover:bg-cream hover:text-espresso/70"
          aria-label="Close"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Scrollable content */}
        <div
          ref={scrollRef}
          className="scrollbar-hide overflow-y-auto px-5 pb-10 pt-1"
        >
          {displayCafe && (
            <>
              {/* ── Hero photo ── */}
              <div className="relative mt-1 h-56 overflow-hidden rounded-2xl bg-tan">
                {displayCafe.photoUrls[0] ? (
                  <img
                    src={displayCafe.photoUrls[0]}
                    alt={`${displayCafe.name} interior`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-tan to-caramel/30" />
                )}
                {/* Badge */}
                <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-xs font-medium text-espresso shadow-soft backdrop-blur-sm">
                  Top Match ✨
                </span>
                {/* Favorite overlay */}
                <div className="absolute right-3 top-3">
                  <FavoriteButton
                    cafeId={displayCafe.placeId}
                    cafeData={{
                      cafeName: displayCafe.name,
                      cafeNeighborhood: displayCafe.vicinity,
                      cafeImage: displayCafe.photoUrls[0] ?? "",
                      cafeTags: tags,
                    }}
                    onAuthRequired={onAuthRequired}
                    className="h-9 w-9 rounded-full bg-cream/95 text-espresso/50 shadow-soft backdrop-blur-sm hover:text-brown"
                  />
                </div>
              </div>

              {/* ── Name + metadata ── */}
              <h2 className="mt-4 font-display text-[26px] font-semibold leading-tight text-espresso">
                {displayCafe.name}
              </h2>
              <p className="mt-1.5 text-sm text-taupe">
                {cafeCategory(displayCafe)}
                {walkMeters !== undefined ? ` · ${walkTimeLabel(walkMeters)}` : ""}
                {" · "}
                {displayCafe.vicinity}
              </p>

              {/* ── Why you'll love it ── */}
              <div ref={reasonRef} className="mt-4 rounded-2xl bg-tan px-4 py-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream text-brown">
                    <SparkleIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-espresso/60">
                    Why you'll love it
                  </span>
                </div>
                {summaryLoading ? (
                  <p className="mt-2.5 font-display text-[15px] italic leading-relaxed text-espresso/35">
                    Crafting your summary…
                  </p>
                ) : summaryData ? (
                  <p className="mt-2.5 font-display text-[15px] italic leading-relaxed text-espresso/80">
                    {summaryData.summary}
                  </p>
                ) : null}
              </div>

              {/* ── Contact rows ── */}
              {(displayCafe.phone || displayCafe.website) && (
                <div className="mt-5 divide-y divide-border/60 border-y border-border/60">
                  {displayCafe.phone && (
                    <a
                      href={`tel:${displayCafe.phone.replace(/[^+\d]/g, "")}`}
                      className="flex items-center gap-3 py-3.5 transition-colors hover:bg-tan/30"
                    >
                      <PhoneIcon className="h-[18px] w-[18px] shrink-0 text-espresso/55" />
                      <span className="flex-1 truncate text-sm text-espresso/85">
                        {displayCafe.phone}
                      </span>
                      <span className="text-xs font-medium text-brown">
                        Call
                      </span>
                    </a>
                  )}
                  {displayCafe.website && (
                    <a
                      href={displayCafe.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 py-3.5 transition-colors hover:bg-tan/30"
                    >
                      <GlobeIcon className="h-[18px] w-[18px] shrink-0 text-espresso/55" />
                      <span className="flex-1 text-sm text-espresso/85">
                        Menu &amp; Website
                      </span>
                      <ExternalLinkIcon className="h-4 w-4 text-taupe" />
                    </a>
                  )}
                </div>
              )}

              {/* ── Space offerings ── */}
              <div className="mt-5">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
                  Space offerings
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {offerings.map((o) => (
                    <span
                      key={o}
                      className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-espresso/75"
                    >
                      {o}
                    </span>
                  ))}
                </div>
              </div>

              {/* ── Open status + address + directions ── */}
              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm text-espresso/85">
                    {displayCafe.vicinity}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-taupe">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        displayCafe.openNow === undefined
                          ? "bg-caramel"
                          : displayCafe.openNow
                            ? "bg-[#7E9B7A]"
                            : "bg-taupe/60"
                      }`}
                    />
                    {displayCafe.openNow === undefined
                      ? "Check hours"
                      : displayCafe.openNow
                        ? "Open now"
                        : "Closed now"}
                  </p>
                </div>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex shrink-0 items-center gap-1 text-xs font-medium text-brown"
                >
                  Get Directions
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* ── CTAs ── */}
              <div className="mt-6 space-y-2.5 pb-2">
                <FavoriteButton
                  cafeId={displayCafe.placeId}
                  cafeData={{
                    cafeName: displayCafe.name,
                    cafeNeighborhood: displayCafe.vicinity,
                    cafeImage: displayCafe.photoUrls[0] ?? "",
                    cafeTags: tags,
                  }}
                  onAuthRequired={onAuthRequired}
                  label="Save to Favorites"
                />
                <button
                  type="button"
                  onClick={() =>
                    reasonRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    })
                  }
                  className="w-full rounded-full bg-tan/80 px-6 py-3.5 text-sm font-medium text-espresso/80 transition-all duration-200 hover:bg-tan active:scale-[0.985]"
                >
                  ✦ Why it's a match
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
