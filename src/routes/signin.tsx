import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "~/lib/authContext";
import {
  AuthCard,
  AuthError,
  AuthHero,
  AuthInput,
} from "~/components/AuthCard";
import { EyeIcon, LockIcon, MailIcon } from "~/components/icons";

export const Route = createFileRoute("/signin")({
  component: SignIn,
});

function SignIn() {
  const { user, loading, signInWithGoogle, signInWithApple, signInWithEmail, sendPasswordReset } =
    useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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
    setNotice("");
    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
      navigate({ to: "/saved" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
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
      const msg = err instanceof Error ? err.message : "Something went wrong";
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
      const msg = err instanceof Error ? err.message : "Something went wrong";
      if (!msg.includes("popup-closed-by-user")) {
        setError(msg);
      }
    }
  }

  async function handleForgotPassword() {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your email above, then tap Forgot Password again.");
      return;
    }
    try {
      await sendPasswordReset(email.trim());
      setNotice("Password reset link sent — check your inbox.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-cream">
        <p className="text-sm text-espresso/40">Loading…</p>
      </div>
    );
  }
  if (user) return null;

  return (
    <div className="min-h-dvh bg-cream">
      <AuthHero />
      <AuthCard
        mode="signin"
        onGoogle={handleGoogle}
        onApple={handleApple}
        onSubmit={handleSubmit}
      >
        {error && <AuthError message={error} />}
        {notice && (
          <p className="rounded-xl bg-sage px-4 py-3 text-sm leading-relaxed text-espresso/80">
            {notice}
          </p>
        )}

        {/* Email */}
        <AuthInput
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          placeholder="you@example.com"
          icon={<MailIcon className="h-[18px] w-[18px]" />}
        />

        {/* Password + eye toggle */}
        <div>
          <AuthInput
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            minLength={6}
            placeholder="Your password"
            icon={<LockIcon className="h-[18px] w-[18px]" />}
            right={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="flex h-8 w-8 items-center justify-center rounded-full text-espresso/45 transition-colors hover:text-espresso/75"
              >
                <EyeIcon off={showPassword} className="h-[18px] w-[18px]" />
              </button>
            }
          />
          {/* Forgot password */}
          <div className="mt-2 text-right">
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-xs font-medium text-taupe transition-colors hover:text-espresso"
            >
              Forgot Password?
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition-all duration-300 hover:bg-brown active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Signing in…" : "Sign In"}
        </button>
      </AuthCard>
    </div>
  );
}
