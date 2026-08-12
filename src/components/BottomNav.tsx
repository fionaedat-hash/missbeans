import { useLocation } from "@tanstack/react-router";
import type { SVGProps } from "react";
import {
  CompassIcon,
  HeartIcon,
  SparkleIcon,
  BagIcon,
  UserIcon,
} from "~/components/icons";

const ITEMS: Array<{
  label: string;
  to: string;
  Icon: (p: SVGProps<SVGSVGElement>) => React.JSX.Element;
}> = [
  { label: "Discover", to: "/discover", Icon: CompassIcon },
  { label: "Saved", to: "/saved", Icon: HeartIcon },
  { label: "For You", to: "/for-you", Icon: SparkleIcon },
  { label: "Orders", to: "/orders", Icon: BagIcon },
  { label: "Profile", to: "/profile", Icon: UserIcon },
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
 * Fixed bottom app nav — simple line icons, quiet until needed.
 * Active = espresso, inactive = muted taupe.
 */
export function BottomNav() {
  const pathname = useLocation().pathname;
  const active = activeLabel(pathname);
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/70 bg-cream/92 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex w-full max-w-md items-end justify-around px-2">
        {ITEMS.map((item) => {
          const isActive = active === item.label;
          return (
            <a
              key={item.label}
              href={item.to}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-[10px] font-medium tracking-wide transition-colors duration-200 ${
                isActive ? "text-espresso" : "text-taupe/80"
              }`}
            >
              <span className="relative">
                <item.Icon
                  className={`h-[22px] w-[22px] transition-all duration-200 ${
                    isActive ? "stroke-[1.8]" : "stroke-[1.4]"
                  }`}
                />
              </span>
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
