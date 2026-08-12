import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "~/lib/authContext";
import {
  AuthCard,
  AuthError,
  AuthHero,
  AuthInput,
} from "~/components/AuthCard";
import { EyeIcon, LockIcon, MailIcon, UserIcon } from "~/components/icons";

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
  const [showPassword, setShowPassword] = useState(false);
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
        mode="signup"
        onGoogle={handleGoogle}
        onApple={handleApple}
        onSubmit={handleSubmit}
      >
        {error && <AuthError message={error} />}

        {/* Name */}
        <AuthInput
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          placeholder="Your name"
          icon={<UserIcon className="h-[18px] w-[18px]" />}
        />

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
        <AuthInput
          id="password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          minLength={6}
          placeholder="At least 6 characters"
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

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-espresso px-6 py-3.5 text-sm font-medium text-cream transition-all duration-300 hover:bg-brown active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Creating account…" : "Create Account"}
        </button>
      </AuthCard>
    </div>
  );
}
