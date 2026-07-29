import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "~/lib/authContext";

export const Route = createFileRoute("/signup")({
  component: SignUp,
});

function SignUp() {
  const {
    user,
    loading,
    signInWithGoogle,
    signInWithApple,
    signUpWithEmail,
  } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate({ to: "/saved" });
    }
  }, [user, loading, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signUpWithEmail(email, password, name || "");
      navigate({ to: "/saved" });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError("");
    try {
      await signInWithGoogle();
      navigate({ to: "/saved" });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong";
      if (!msg.includes("popup-closed-by-user")) {
        setError(msg);
      }
    }
  }

  async function handleApple() {
    setError("");
    try {
      await signInWithApple();
      navigate({ to: "/saved" });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong";
      if (!msg.includes("popup-closed-by-user")) {
        setError(msg);
      }
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-cream">
        <p className="text-espresso/40">Loading…</p>
      </div>
    );
  }

  if (user) return null;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream px-6 py-24">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-10 text-center">
          <Link
            to="/"
            className="font-display text-2xl font-semibold tracking-wide text-espresso"
          >
            MissBean
          </Link>
          <h1 className="mt-4 font-display text-2xl font-semibold text-espresso">
            Join MissBean
          </h1>
          <p className="mt-2 text-sm text-espresso/50">
            Create your account
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* OAuth buttons */}
        <div className="space-y-3">
          {/* Google */}
          <button
            type="button"
            onClick={handleGoogle}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-tan bg-cream px-6 py-3 text-sm font-medium text-espresso transition-all duration-300 hover:bg-white hover:shadow-md"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>

          {/* Apple */}
          <button
            type="button"
            onClick={handleApple}
            className="flex w-full items-center justify-center gap-3 rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-md"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11Z" />
            </svg>
            Continue with Apple
          </button>
        </div>

        {/* Divider */}
        <div className="my-7 flex items-center gap-3">
          <div className="h-px flex-1 bg-tan" />
          <span className="text-xs font-medium text-espresso/30 uppercase tracking-wider">
            or
          </span>
          <div className="h-px flex-1 bg-tan" />
        </div>

        {/* Sign-up form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-espresso/70 mb-1.5"
            >
              Name{" "}
              <span className="text-espresso/30 font-normal">(optional)</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className="w-full rounded-xl border border-tan bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/30 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/20 transition-colors"
              placeholder="Your name"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-espresso/70 mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-tan bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/30 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/20 transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-espresso/70 mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={6}
              className="w-full rounded-xl border border-tan bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/30 focus:border-caramel focus:outline-none focus:ring-2 focus:ring-caramel/20 transition-colors"
              placeholder="At least 6 characters"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-espresso px-6 py-3 text-sm font-medium text-cream transition-all duration-300 hover:bg-espresso-light hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Creating account…" : "Create Account"}
          </button>
        </form>

        {/* Footer link */}
        <p className="mt-8 text-center text-sm text-espresso/50">
          Already have an account?{" "}
          <Link
            to="/signin"
            className="font-medium text-golden hover:text-golden-light transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
