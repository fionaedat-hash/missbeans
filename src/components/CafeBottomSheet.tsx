import type { PlaceCafe } from "~/components/CafeDetailSheet";
import { CafeResultCard } from "~/components/CafeResultCard";

interface CafeBottomSheetProps {
  cafes: PlaceCafe[];
  /** Walking distance in meters per placeId (optional). */
  distances?: Record<string, number>;
  onOpen: (cafe: PlaceCafe) => void;
  onInsight: (cafe: PlaceCafe) => void;
  onAuthRequired?: () => void;
  className?: string;
}

/**
 * The core discover bottom sheet — warm-white, rounded top corners,
 * floating over the map. Holds the "Top matches" results list.
 */
export function CafeBottomSheet({
  cafes,
  distances,
  onOpen,
  onInsight,
  onAuthRequired,
  className = "",
}: CafeBottomSheetProps) {
  return (
    <section
      className={`flex flex-col overflow-hidden rounded-t-[30px] bg-[#FFFDFB] shadow-sheet ${className}`}
    >
      {/* Drag handle */}
      <div className="flex shrink-0 justify-center pb-1 pt-3">
        <div className="h-1 w-10 rounded-full bg-border" />
      </div>

      {/* Header */}
      <div className="flex shrink-0 items-end justify-between px-5 pb-1 pt-1">
        <h2 className="font-display text-[21px] font-semibold leading-tight text-espresso">
          Top matches for you
        </h2>
        <span className="pb-0.5 text-[11px] font-medium text-taupe">
          Sorted by AI ✨
        </span>
      </div>

      {/* Results */}
      <div className="scrollbar-hide flex-1 overflow-y-auto px-5 pb-[96px] pt-1 lg:pb-8">
        {cafes.length === 0 ? (
          <div className="flex h-full min-h-[160px] flex-col items-center justify-center gap-2 text-center">
            <p className="font-display text-base italic text-espresso/40">
              Finding beautiful cafés nearby…
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {cafes.map((cafe) => (
              <CafeResultCard
                key={cafe.placeId}
                cafe={cafe}
                walkMeters={distances?.[cafe.placeId]}
                onOpen={onOpen}
                onInsight={onInsight}
                onAuthRequired={onAuthRequired}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
