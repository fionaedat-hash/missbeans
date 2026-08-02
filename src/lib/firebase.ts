let firebaseModules: {
  app: typeof import("firebase/app");
  auth: typeof import("firebase/auth");
  firestore: typeof import("firebase/firestore");
} | null = null;

async function ensureModules() {
  if (!firebaseModules) {
    const [app, auth, firestore] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
      import("firebase/firestore"),
    ]);
    firebaseModules = { app, auth, firestore };
  }
  return firebaseModules;
}

export function isFirebaseAvailable(): boolean {
  return (
    typeof window !== "undefined" && !!import.meta.env.VITE_FIREBASE_API_KEY
  );
}

// ─── Shared Firebase App ───────────────────────────────────

let _app: import("firebase/app").FirebaseApp | null = null;

async function getApp() {
  if (_app) return _app;
  const { app } = await ensureModules();
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  };
  _app = app.initializeApp(firebaseConfig);
  return _app;
}

// ─── Auth ──────────────────────────────────────────────────

let _auth: import("firebase/auth").Auth | null = null;
let _googleProvider: import("firebase/auth").GoogleAuthProvider | null = null;
let _appleProvider: import("firebase/auth").OAuthProvider | null = null;

async function initAuth() {
  if (_auth) return _auth;
  const fbApp = await getApp();
  const { auth } = await ensureModules();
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

// ─── Firestore ─────────────────────────────────────────────

let _db: import("firebase/firestore").Firestore | null = null;

export async function getDb(): Promise<
  import("firebase/firestore").Firestore
> {
  if (_db) return _db;
  const fbApp = await getApp();
  const { firestore } = await ensureModules();
  _db = firestore.getFirestore(fbApp);
  return _db;
}
