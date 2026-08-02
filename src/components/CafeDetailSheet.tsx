import { useCallback, useEffect, useRef, useState } from "react";
import { generateAISummary, type PlaceSummaryOutput } from "~/lib/aiSummary";
import { FavoriteButton } from "~/components/FavoriteButton";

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
}

interface CafeDetailSheetProps {
  cafe: PlaceCafe | null;
  onClose: () => void;
  onAuthRequired?: () => void;
}

// ── Star rating SVG ───────────────────────────────────────

function StarIcon({
  filled,
  half,
}: {
  filled: boolean;
  half: boolean;
}) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      className="inline-block"
      aria-hidden="true"
    >
      <defs>
        {half && (
          <linearGradient id={`half-grad-${filled}`}>
            <stop offset="50%" stopColor="#c4a23e" />
            <stop offset="50%" stopColor="#d9cdb3" />
          </linearGradient>
        )}
      </defs>
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={
          half
            ? `url(#half-grad-${filled})`
            : filled
              ? "#c4a23e"
              : "#d9cdb3"
        }
      />
    </svg>
  );
}

function StarRating({ rating }: { rating?: number }) {
  const safe = rating ?? 0;
  const stars: { filled: boolean; half: boolean }[] = [];

  for (let i = 1; i <= 5; i++) {
    if (safe >= i) {
      stars.push({ filled: true, half: false });
    } else if (safe >= i - 0.75) {
      stars.push({ filled: true, half: true });
    } else {
      stars.push({ filled: false, half: false });
    }
  }

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${safe.toFixed(1)} out of 5 stars`}>
      {stars.map((s, i) => (
        <StarIcon key={i} filled={s.filled} half={s.half} />
      ))}
    </span>
  );
}

// ── Component ─────────────────────────────────────────────

export function CafeDetailSheet({
  cafe,
  onClose,
  onAuthRequired,
}: CafeDetailSheetProps) {
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [summaryData, setSummaryData] = useState<PlaceSummaryOutput | null>(
    null,
  );
  const [summaryLoading, setSummaryLoading] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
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
      }, 300);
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
      sheetRef.current.style.transform = `translateY(${delta}px)`;
      sheetRef.current.style.transition = "none";
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!dragging.current || !sheetRef.current) return;
    dragging.current = false;
    const delta = currentY.current - startY.current;
    if (delta > 80) {
      handleClose();
    }
    sheetRef.current.style.transform = "";
    sheetRef.current.style.transition = "";
  }, [handleClose]);

  if (!cafe && !animating) return null;

  const displayCafe = cafe;
  const directionsUrl =
    displayCafe
      ? `https://www.google.com/maps/dir/?api=1&destination=${displayCafe.lat},${displayCafe.lng}`
      : "#";

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-colors duration-300 ${
          visible ? "bg-espresso/10" : "bg-espresso/0"
        }`}
        onClick={handleClose}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`fixed bottom-0 left-0 right-0 z-50 flex flex-col rounded-t-3xl bg-cream shadow-[0_-8px_40px_rgba(60,36,21,0.12)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ maxHeight: "72vh" }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-caramel/40" />
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-espresso/5 text-espresso/40 backdrop-blur-sm transition-colors hover:bg-espresso/10 hover:text-espresso/60"
          aria-label="Close"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Scrollable content */}
        <div className="overflow-y-auto px-5 pb-8 pt-1">
          {displayCafe && (
            <>
              {/* ── Hero photo strip ── */}
              {displayCafe.photoUrls.length > 0 ? (
                <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 scrollbar-hide">
                  {displayCafe.photoUrls.slice(0, 5).map((url, i) => (
                    <div
                      key={i}
                      className="h-52 min-w-[280px] flex-shrink-0 overflow-hidden rounded-xl"
                    >
                      <img
                        src={url}
                        alt={`${displayCafe.name} photo ${i + 1}`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                /* Warm gradient placeholder when no photos */
                <div className="-mx-5 mb-5 h-52 bg-gradient-to-br from-tan via-tan-light to-caramel/30 px-5" />
              )}

              {/* ── Save button + Name ── */}
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold leading-tight text-espresso">
                  {displayCafe.name}
                </h2>
                <FavoriteButton
                  cafeId={displayCafe.placeId}
                  cafeData={{
                    cafeName: displayCafe.name,
                    cafeNeighborhood: displayCafe.vicinity,
                    cafeImage: displayCafe.photoUrls[0] ?? "",
                    cafeTags: summaryData?.tags ?? [],
                  }}
                  onAuthRequired={onAuthRequired}
                  className="mt-1 flex-shrink-0"
                />
              </div>

              {/* ── Rating ── */}
              {displayCafe.rating !== undefined && displayCafe.rating > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <StarRating rating={displayCafe.rating} />
                  <span className="text-sm font-medium text-espresso/70">
                    {displayCafe.rating.toFixed(1)}
                  </span>
                  {displayCafe.userRatingsTotal !== undefined &&
                    displayCafe.userRatingsTotal > 0 && (
                      <span className="text-sm text-espresso/40">
                        ({displayCafe.userRatingsTotal.toLocaleString()} reviews)
                      </span>
                    )}
                </div>
              )}

              {/* ── Open now badge ── */}
              {displayCafe.openNow !== undefined && (
                <span
                  className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    displayCafe.openNow
                      ? "bg-green-100 text-green-700"
                      : "bg-red-50 text-red-400"
                  }`}
                >
                  {displayCafe.openNow ? "Open now" : "Closed"}
                </span>
              )}

              {/* ── Address ── */}
              <p className="mt-2 text-sm leading-relaxed text-espresso/50">
                {displayCafe.vicinity}
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-golden transition-colors hover:text-golden-light"
              >
                Get directions
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17L17 7M17 7H7m10 0v10" />
                </svg>
              </a>

              {/* ── Tags ── */}
              {summaryData && summaryData.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {summaryData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-tan/50 px-2.5 py-1 text-xs font-medium text-espresso/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* ── "Why you'll love it" ── */}
              <div className="mt-4 rounded-xl bg-tan-light/50 px-4 py-4">
                {summaryLoading ? (
                  <p className="font-display text-sm italic text-espresso/30 animate-pulse">
                    Crafting your summary…
                  </p>
                ) : summaryData ? (
                  <p className="font-display text-sm italic leading-relaxed text-espresso/70">
                    {summaryData.summary}
                  </p>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
