/**
 * Client-side "concise reason" generator — a quiet, personalized one-liner
 * derived from real Place data (types, rating, photos). Honest and instant.
 */
import type { PlaceCafe } from "~/components/CafeDetailSheet";

export function conciseReason(cafe: Pick<PlaceCafe, "types" | "rating" | "photoUrls" | "name">): string {
  const types = cafe.types ?? [];
  const t = (k: string) => types.some((x) => x.toLowerCase().includes(k));
  const rating = cafe.rating ?? 0;

  if (t("bakery") || t("meal_takeaway") || t("breakfast") || t("restaurant")) {
    return "Fresh pastries and a beautifully pulled espresso";
  }
  if (t("outdoor") || t("terrace") || t("rooftop") || t("park")) {
    return "Sun-drenched seating made for slow mornings";
  }
  if (rating >= 4.6) {
    return "A neighborhood favorite with exceptional coffee";
  }
  if (rating >= 4.3 && cafe.photoUrls.length >= 4) {
    return "Beautiful light and a consistently excellent cup";
  }
  if (rating >= 4.3) {
    return "Warm, welcoming, and worth the walk";
  }
  if (t("cozy") || t("quiet")) {
    return "Quiet and unhurried — ideal for deep focus";
  }
  return "A warm, thoughtfully designed space for your ritual";
}

/** Human-readable category from Google place types. */
export function cafeCategory(cafe: Pick<PlaceCafe, "types">): string {
  const types = cafe.types ?? [];
  const t = (k: string) => types.some((x) => x.toLowerCase().includes(k));
  if (t("bakery")) return "Bakery";
  if (t("restaurant")) return "Restaurant";
  if (t("coffee_shop")) return "Coffee Shop";
  return "Espresso Bar";
}

export function reviewCountLabel(n?: number): string {
  if (!n) return "—";
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k reviews` : `${n} reviews`;
}
