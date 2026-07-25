import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "~/lib/useAuth";

export const Route = createFileRoute("/signup")({
  component: SignUp,
});

function SignUp() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate({ to: "/" });
    }
  }, [user, loading, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name: name || undefined }),
      });

      const data = (await res.json()) as {
        user?: unknown;
        error?: string;
      };

      if (!res.ok || data.error) {
        setError(data.error ?? "Something went wrong");
        setSubmitting(false);
        return;
      }

      // Navigate home on success
      navigate({ to: "/" });
    } catch {
      setError("Unable to connect. Please try again.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-cream">
        <p className="text-espresso/40">Loading…</p>
      </div>
    );
  }

  if (user) return null; // Will redirect via useEffect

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
          <p className="mt-3 text-sm text-espresso/50">
            Create your account
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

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
