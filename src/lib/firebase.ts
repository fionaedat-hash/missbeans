let firebaseModules: {
  app: typeof import("firebase/app");
  auth: typeof import("firebase/auth");
} | null = null;

async function ensureModules() {
  if (!firebaseModules) {
    const [app, auth] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
    ]);
    firebaseModules = { app, auth };
  }
  return firebaseModules;
}

export function isFirebaseAvailable(): boolean {
  return (
    typeof window !== "undefined" && !!import.meta.env.VITE_FIREBASE_API_KEY
  );
}

let _auth: import("firebase/auth").Auth | null = null;
let _googleProvider: import("firebase/auth").GoogleAuthProvider | null = null;
let _appleProvider: import("firebase/auth").OAuthProvider | null = null;

async function initAuth() {
  if (_auth) return _auth;
  const { app, auth } = await ensureModules();
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  };
  const fbApp = app.initializeApp(firebaseConfig);
  _auth = auth.getAuth(fbApp);
  _googleProvider = new auth.GoogleAuthProvider();
  _appleProvider = new auth.OAuthProvider("apple.com");
  return _auth;
}

export async function getAuth(): Promise<import("firebase/auth").Auth> {
  return initAuth();
}

export async function getGoogleProvider(): Promise<
  import("firebase/auth").GoogleAuthProvider
> {
  if (!_googleProvider) await initAuth();
  return _googleProvider!;
}

export async function getAppleProvider(): Promise<
  import("firebase/auth").OAuthProvider
> {
  if (!_appleProvider) await initAuth();
  return _appleProvider!;
}
