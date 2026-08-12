const FILTERS = ["All", "Work", "Quiet", "Aesthetic", "Pastries"] as const;

/**
 * Horizontal pill filter row. Active = espresso bg + cream text,
 * inactive = soft cream, light and quiet.
 */
export function FilterChips({
  active,
  onChange,
}: {
  active: string;
  onChange: (filter: string) => void;
}) {
  return (
    <div className="scrollbar-hide -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
      {FILTERS.map((item) => {
        const isActive = active === item;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-pressed={isActive}
            className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-medium tracking-wide transition-colors duration-200 ${
              isActive
                ? "bg-espresso text-cream shadow-soft"
                : "bg-tan/90 text-espresso/70 hover:bg-tan"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
