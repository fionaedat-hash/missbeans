import { FavoriteButton } from "~/components/FavoriteButton";
import { SparkleIcon, StarIcon } from "~/components/icons";
import type { PlaceCafe } from "~/components/CafeDetailSheet";
import { cafeCategory, conciseReason, reviewCountLabel } from "~/lib/reason";
import { walkTimeLabel } from "~/lib/distance";

interface CafeResultCardProps {
  cafe: PlaceCafe;
  /** Walking distance in meters from the user (optional). */
  walkMeters?: number;
  /** Open the café detail experience. */
  onOpen: (cafe: PlaceCafe) => void;
  /** Open the AI insight view. */
  onInsight: (cafe: PlaceCafe) => void;
  onAuthRequired?: () => void;
}

/**
 * Premium recommendation card — editorial, airy, image-led.
 * Not a database row.
 */
export function CafeResultCard({
  cafe,
  walkMeters,
  onOpen,
  onInsight,
  onAuthRequired,
}: CafeResultCardProps) {
  const metaBits = [
    cafe.rating ? `${cafe.rating.toFixed(1)}` : null,
    cafe.userRatingsTotal ? reviewCountLabel(cafe.userRatingsTotal) : null,
    cafeCategory(cafe),
    walkMeters !== undefined ? walkTimeLabel(walkMeters) : null,
  ].filter(Boolean);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(cafe)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(cafe);
        }
      }}
      className="motion-card group flex w-full cursor-pointer items-start gap-3.5 rounded-2xl px-1 py-3.5 text-left hover:bg-tan/40 active:scale-[0.992]"
    >
      {/* Image */}
      <div className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-2xl bg-tan">
        {cafe.photoUrls[0] ? (
          <img
            src={cafe.photoUrls[0]}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-tan to-caramel/25" />
        )}
      </div>

      {/* Body */}
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="truncate font-display text-[19px] font-medium leading-snug text-espresso">
          {cafe.name}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-[11.5px] text-taupe">
          {cafe.rating ? (
            <StarIcon className="h-3 w-3 text-caramel" />
          ) : null}
          <span className="truncate">{metaBits.join(" · ")}</span>
        </p>
        <p className="mt-2 text-xs leading-snug text-taupe">
          <span className="font-medium text-espresso/75">
            Why you'll love it
          </span>{" "}
          <span className="text-espresso/50">
            — {conciseReason(cafe)}
          </span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 flex-col items-center gap-2 pt-0.5">
        <FavoriteButton
          cafeId={cafe.placeId}
          cafeData={{
            cafeName: cafe.name,
            cafeNeighborhood: cafe.vicinity,
            cafeImage: cafe.photoUrls[0] ?? "",
            cafeTags: [],
          }}
          onAuthRequired={onAuthRequired}
          className="h-8 w-8 rounded-full bg-tan/70 text-espresso/45 hover:text-brown"
        />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onInsight(cafe);
          }}
          aria-label="Why this café is a match"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-espresso/45 shadow-card transition-all duration-200 hover:text-brown active:scale-90"
        >
          <SparkleIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
