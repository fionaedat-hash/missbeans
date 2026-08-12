import { Link } from "@tanstack/react-router";
import { useAuth } from "~/lib/authContext";
import { HeartIcon } from "~/components/icons";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Good evening";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * MissBean discovery header — wordmark, dynamic greeting, tagline,
 * favorites shortcut and circular profile mark.
 */
export function MissBeanHeader() {
  const { user } = useAuth();
  const displayName = user?.displayName ?? user?.email?.split("@")[0] ?? "Fiona";
  const initial = (displayName || "F").charAt(0).toUpperCase();

  return (
    <header className="w-full">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold leading-none tracking-tight text-espresso">
            MissBean
          </h1>
          <p className="mt-2 text-sm font-medium text-espresso">
            {greeting()}, {displayName} ✨
          </p>
          <p className="text-sm text-taupe">
            Find your next coffee ritual.
          </p>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          <Link
            to="/saved"
            aria-label="Saved cafés"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/90 text-espresso/70 shadow-soft backdrop-blur-sm transition-all duration-200 hover:text-espresso active:scale-95"
          >
            <HeartIcon className="h-[18px] w-[18px]" />
          </Link>
          <Link
            to="/profile"
            aria-label="Profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brown font-display text-[15px] font-medium text-cream shadow-soft transition-all duration-200 active:scale-95"
          >
            {initial}
          </Link>
        </div>
      </div>
    </header>
  );
}
