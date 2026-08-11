import { useLocation } from "@tanstack/react-router";

const ITEMS: Array<{ icon: string; label: string; to: string }> = [
  { icon: "⌖", label: "Discover", to: "/discover" },
  { icon: "♡", label: "Saved", to: "/saved" },
  { icon: "✦", label: "For You", to: "/for-you" },
  { icon: "▱", label: "Orders", to: "/orders" },
  { icon: "◯", label: "Profile", to: "/profile" },
];

/** Map a pathname to the matching nav label (exact match). */
function activeLabel(pathname: string): string | null {
  for (const item of ITEMS) {
    if (pathname === item.to || pathname.startsWith(item.to + "/")) {
      return item.label;
    }
  }
  return null;
}

/**
 * Fixed bottom app nav, shared across the app.
 * The active tab is derived from the current route.
 */
export function BottomNav() {
  const pathname = useLocation().pathname;
  const active = activeLabel(pathname);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t border-border bg-white/95 px-2 pb-3 pt-3 backdrop-blur">
      <div className="flex w-full max-w-md justify-around">
        {ITEMS.map((item) => {
          const isActive = active === item.label;
          return (
            <a
              key={item.label}
              href={item.to}
              className={`flex flex-col items-center gap-1 text-[11px] ${
                isActive ? "text-brown" : "text-espresso/45"
              }`}
            >
              <span className="text-xl leading-5">{item.icon}</span>
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
