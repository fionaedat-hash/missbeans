import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  AppleIcon,
  FacebookIcon,
  GoogleIcon,
  LockIcon,
} from "~/components/icons";

export const AUTH_HERO_IMAGE =
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&h=800&fit=crop";

// ── Hero — coffee visual, dark overlay, wordmark ──────────

export function AuthHero() {
  return (
    <div className="relative h-[50vh] min-h-[360px] w-full overflow-hidden">
      <img
        src={AUTH_HERO_IMAGE}
        alt=""
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-espresso/45" />
      <div className="absolute inset-0 bg-gradient-to-b from-espresso/20 via-transparent to-espresso/60" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <h1 className="font-display text-[42px] font-semibold tracking-tight text-cream">
          MissBean
        </h1>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.32em] text-cream/80">
          Find your next coffee ritual
        </p>
      </div>
    </div>
  );
}

// ── Tabs — espresso underline for the active one ──────────

export function AuthTabs({ mode }: { mode: "signin" | "signup" }) {
  return (
    <div className="grid grid-cols-2 border-b border-border/70">
      <Link
        to="/signin"
        className={`border-b-2 pb-3 text-center text-sm font-medium transition-colors duration-200 ${
          mode === "signin"
            ? "border-espresso text-espresso"
            : "border-transparent text-taupe hover:text-espresso/70"
        }`}
      >
        Sign In
      </Link>
      <Link
        to="/signup"
        className={`border-b-2 pb-3 text-center text-sm font-medium transition-colors duration-200 ${
          mode === "signup"
            ? "border-espresso text-espresso"
            : "border-transparent text-taupe hover:text-espresso/70"
        }`}
      >
        Sign Up
      </Link>
    </div>
  );
}

// ── Minimal input with left icon + optional right action ──

interface AuthInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: React.ReactNode;
  right?: React.ReactNode;
}

export function AuthInput({ icon, right, className, ...props }: AuthInputProps) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-espresso/40">
        {icon}
      </span>
      <input
        {...props}
        className={`w-full rounded-2xl bg-tan/70 py-3.5 pl-11 pr-11 text-sm text-espresso transition-all duration-200 outline-none placeholder:text-espresso/35 focus:bg-cream focus:ring-1 focus:ring-espresso/25 ${
          className ?? ""
        }`}
      />
      {right ? (
        <span className="absolute right-3 top-1/2 -translate-y-1/2">
          {right}
        </span>
      ) : null}
    </div>
  );
}

// ── Error message ─────────────────────────────────────────

export function AuthError({ message }: { message: string }) {
  return (
    <p className="rounded-xl bg-tan px-4 py-3 text-sm leading-relaxed text-espresso/80">
      {message}
    </p>
  );
}

// ── Social buttons — subtle, pill, light border ───────────

export function SocialButtons({
  onGoogle,
  onApple,
  onFacebook,
}: {
  onGoogle: () => void;
  onApple: () => void;
  onFacebook: () => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <button
        type="button"
        onClick={onFacebook}
        aria-label="Continue with Facebook"
        className="flex h-12 items-center justify-center rounded-full border border-border bg-white text-espresso/60 transition-all duration-200 hover:bg-tan/40 active:scale-[0.97]"
      >
        <FacebookIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onGoogle}
        aria-label="Continue with Google"
        className="flex h-12 items-center justify-center rounded-full border border-border bg-white transition-all duration-200 hover:bg-tan/40 active:scale-[0.97]"
      >
        <GoogleIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onApple}
        aria-label="Continue with Apple"
        className="flex h-12 items-center justify-center rounded-full border border-border bg-white text-espresso/70 transition-all duration-200 hover:bg-tan/40 active:scale-[0.97]"
      >
        <AppleIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

// ── Form card — overlaps the hero ─────────────────────────

export function AuthCard({
  mode,
  onGoogle,
  onApple,
  onSubmit,
  children,
}: {
  mode: "signin" | "signup";
  onGoogle: () => void;
  onApple: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: ReactNode;
}) {
  const [fbNote, setFbNote] = useState(false);
  return (
    <main className="relative z-10 -mt-12 min-h-dvh bg-[#FFFDFB] rounded-t-[32px] px-6 pb-10 pt-6 shadow-sheet">
      <div className="mx-auto max-w-sm">
        <AuthTabs mode={mode} />
        <form onSubmit={onSubmit} className="mt-7 space-y-4">
          {children}
        </form>

        {/* or divider */}
        <div className="my-7 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-taupe">
            or
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Social */}
        <SocialButtons
          onFacebook={() => {
            setFbNote(true);
          }}
          onGoogle={onGoogle}
          onApple={onApple}
        />
        {fbNote && (
          <p className="mt-3 text-center text-xs leading-relaxed text-taupe">
            Facebook sign-in is coming soon — try Google or Apple.
          </p>
        )}

        {/* Footer */}
        <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-xs text-taupe">
          <LockIcon className="h-3.5 w-3.5" />
          Your data is safe with us.
        </p>
      </div>
    </main>
  );
}
