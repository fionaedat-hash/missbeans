import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

interface PremiumGateProps {
  /** The full content to show only to premium members */
  children: ReactNode;
  /** Shortened preview shown to non-premium users */
  preview?: ReactNode;
  /** Whether the user has a premium subscription (defaults to false) */
  isPremium?: boolean;
  /** Optional className for the wrapper */
  className?: string;
}

/**
 * Wraps premium content. If isPremium is false, shows a blurred/truncated
 * preview with a CTA to join the membership.
 */
export function PremiumGate({
  children,
  preview,
  isPremium = false,
  className = "",
}: PremiumGateProps) {
  if (isPremium) {
    return <>{children}</>;
  }

  return (
    <div className={`relative ${className}`}>
      {/* Blurred/truncated preview */}
      <div className="relative overflow-hidden">
        <div className="select-none opacity-40 blur-[2px]">{preview ?? children}</div>
        {/* Fade gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-cream/50 to-cream" />
      </div>

      {/* CTA overlay */}
      <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-golden/30 bg-tan-light/40 px-6 py-8 text-center">
        <div className="flex items-center gap-2">
          <svg
            className="h-5 w-5 text-golden"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
            />
          </svg>
          <span className="text-sm font-semibold uppercase tracking-wider text-golden">
            Member Exclusive
          </span>
        </div>
        <h3 className="font-display text-xl font-semibold text-espresso">
          Join to unlock full details
        </h3>
        <p className="max-w-md text-sm leading-relaxed text-espresso/60">
          MissBean Coffee Club members get full access to every curated cafe
          profile, including exclusive spaces and in-depth editorial guides.
        </p>
        <Link
          to="/membership"
          className="inline-block rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg"
        >
          Join the Club — $7/month
        </Link>
      </div>
    </div>
  );
}
