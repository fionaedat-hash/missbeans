import { useCallback, useEffect, useRef, useState } from "react";
import type { Cafe } from "~/data/cafes";

interface CafeDetailSheetProps {
  cafe: Cafe | null;
  onClose: () => void;
}

export function CafeDetailSheet({ cafe, onClose }: CafeDetailSheetProps) {
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number>(0);
  const currentY = useRef<number>(0);
  const dragging = useRef(false);

  // Animate in when cafe changes
  useEffect(() => {
    if (cafe) {
      // Small delay so the browser can paint before animating
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setAnimating(true);
      setVisible(false);
      const timer = setTimeout(() => {
        setAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [cafe?.id]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  // --- Touch/drag to dismiss ---
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      startY.current = e.touches[0].clientY;
      dragging.current = true;
    },
    [],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!dragging.current || !sheetRef.current) return;
      currentY.current = e.touches[0].clientY;
      const delta = currentY.current - startY.current;
      if (delta > 0) {
        sheetRef.current.style.transform = `translateY(${delta}px)`;
        sheetRef.current.style.transition = "none";
      }
    },
    [],
  );

  const handleTouchEnd = useCallback(() => {
    if (!dragging.current || !sheetRef.current) return;
    dragging.current = false;
    const delta = currentY.current - startY.current;
    if (delta > 80) {
      // Dismiss
      handleClose();
    }
    // Reset position
    sheetRef.current.style.transform = "";
    sheetRef.current.style.transition = "";
  }, [handleClose]);

  // Don't render anything if no cafe and not animating out
  if (!cafe && !animating) return null;

  const displayCafe = cafe;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-espresso/0 transition-colors duration-300 ${
          visible ? "bg-espresso/10" : ""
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
        style={{ maxHeight: "55vh" }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-caramel/40" />
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-espresso/5 text-espresso/40 transition-colors hover:bg-espresso/10 hover:text-espresso/60"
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

        {/* Content */}
        <div className="overflow-y-auto px-5 pb-8 pt-1">
          {displayCafe && (
            <>
              {/* Hero image */}
              <div className="relative mb-4 overflow-hidden rounded-xl">
                <img
                  src={displayCafe.imageUrl}
                  alt={displayCafe.name}
                  className="h-48 w-full object-cover"
                />
                {displayCafe.isPremium && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-golden/30 bg-cream/90 px-2.5 py-1 text-xs font-medium text-golden backdrop-blur-sm">
                    <svg
                      className="h-3 w-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                      />
                    </svg>
                    Member
                  </span>
                )}
              </div>

              {/* Name + location */}
              <h2 className="font-display text-xl font-semibold leading-tight text-espresso">
                {displayCafe.name}
              </h2>
              <p className="mt-1 text-sm font-medium uppercase tracking-wider text-caramel">
                {displayCafe.neighborhood}, {displayCafe.city}
              </p>

              {/* Tags */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {displayCafe.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-tan/50 px-2.5 py-1 text-xs font-medium text-espresso/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Description */}
              <p className="mt-3 text-sm leading-relaxed text-espresso/60 line-clamp-2">
                {displayCafe.shortDescription}
              </p>

              {/* Link to full details */}
              <a
                href={`/cafes/${displayCafe.id}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-golden transition-colors hover:text-golden-light"
              >
                View full details
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </>
          )}
        </div>
      </div>
    </>
  );
}
