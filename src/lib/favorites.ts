import { getDb } from "./firebase";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";

// ─── Types ─────────────────────────────────────────────────

export interface FavoriteCafe {
  userId: string;
  cafeId: string;
  cafeName: string;
  cafeNeighborhood: string;
  cafeImage: string;
  cafeTags: string[];
  createdAt: Timestamp;
}

// ─── Toggle (add or remove) ────────────────────────────────

/**
 * Toggle a cafe in the user's favorites.
 * Returns `true` if the cafe was added, `false` if it was removed.
 */
export async function toggleFavorite(
  userId: string,
  cafe: Omit<FavoriteCafe, "userId" | "createdAt">,
): Promise<boolean> {
  const db = await getDb();
  const docId = `${userId}_${cafe.cafeId}`;
  const docRef = doc(db, "favorites", docId);

  const snapshot = await getDoc(docRef);

  if (snapshot.exists()) {
    await deleteDoc(docRef);
    return false;
  }

  await setDoc(docRef, {
    ...cafe,
    userId,
    createdAt: Timestamp.now(),
  });

  return true;
}

// ─── Fetch all favorites for a user ────────────────────────

export async function getFavorites(userId: string): Promise<FavoriteCafe[]> {
  const db = await getDb();
  const q = query(
    collection(db, "favorites"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as FavoriteCafe);
}

// ─── Check if a single cafe is favorited ───────────────────

export async function isFavorited(
  userId: string,
  cafeId: string,
): Promise<boolean> {
  const db = await getDb();
  const docId = `${userId}_${cafeId}`;
  const docRef = doc(db, "favorites", docId);
  const snapshot = await getDoc(docRef);
  return snapshot.exists();
}
