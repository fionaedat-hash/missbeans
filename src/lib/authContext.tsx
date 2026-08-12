import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User as FirebaseUser } from "firebase/auth";
import {
  getAuth,
  getGoogleProvider,
  getAppleProvider,
  isFirebaseAvailable,
} from "~/lib/firebase";

// ─── Types ───────────────────────────────────────────────

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    email: string,
    password: string,
    name: string,
  ) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

// ─── Helpers ─────────────────────────────────────────────

function toAuthUser(fb: FirebaseUser | null): AuthUser | null {
  if (!fb) return null;
  return {
    uid: fb.uid,
    email: fb.email,
    displayName: fb.displayName,
  };
}

// ─── Context ─────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseAvailable()) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    async function init() {
      try {
        const auth = await getAuth();
        const { onAuthStateChanged } = await import("firebase/auth");
        if (cancelled) return;
        unsubscribe = onAuthStateChanged(auth, (fbUser) => {
          setUser(toAuthUser(fbUser));
          setLoading(false);
        });
      } catch {
        if (!cancelled) setLoading(false);
      }
    }

    init();

    // Safety timeout
    const timeout = setTimeout(() => {
      if (!cancelled) setLoading(false);
    }, 5000);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    const { signInWithPopup } = await import("firebase/auth");
    const auth = await getAuth();
    const provider = await getGoogleProvider();
    await signInWithPopup(auth, provider);
  };

  const signInWithApple = async () => {
    const { signInWithPopup } = await import("firebase/auth");
    const auth = await getAuth();
    const provider = await getAppleProvider();
    await signInWithPopup(auth, provider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { signInWithEmailAndPassword } = await import("firebase/auth");
    const auth = await getAuth();
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    name: string,
  ) => {
    const { createUserWithEmailAndPassword, updateProfile } =
      await import("firebase/auth");
    const auth = await getAuth();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name && cred.user) {
      await updateProfile(cred.user, { displayName: name });
      setUser(
        toAuthUser({ ...cred.user, displayName: name } as FirebaseUser),
      );
    }
  };

  const signOut = async () => {
    const { signOut: fbSignOut } = await import("firebase/auth");
    const auth = await getAuth();
    await fbSignOut(auth);
  };

  const sendPasswordReset = async (email: string) => {
    const { sendPasswordResetEmail } = await import("firebase/auth");
    const auth = await getAuth();
    await sendPasswordResetEmail(auth, email);
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithGoogle,
        signInWithApple,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}
