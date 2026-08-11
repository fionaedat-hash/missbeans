/**
 * AI "Why You'll Love It" engine for MissBean.
 *
 * Accepts a subset of Google Place details (or curated cafe data) and returns:
 * - A warm, editorial one-paragraph summary
 * - Matched tag labels
 *
 * Built as a TanStack Start server function so it runs on the server
 * and is called via RPC from the client. Currently uses pure heuristics;
 * structure makes it easy to swap in OpenAI/Anthropic later.
 */
import { createServerFn } from "@tanstack/react-start";

// ── Input / Output types ──────────────────────────────────

export interface PlaceSummaryInput {
  name: string;
  types?: string[];
  rating?: number;
  userRatingsTotal?: number;
  priceLevel?: number;
  vicinity?: string;
  photosCount?: number;
  hasOutdoorSeating?: boolean;
  /** Day-of-week strings e.g. "Monday", "Tuesday" — length suggests open days */
  openDays?: string[];
  /** True when the cafe comes from MissBean's curated collection */
  isCurated?: boolean;
}

export interface PlaceSummaryOutput {
  summary: string;
  tags: string[];
}

// ── Tag definitions ───────────────────────────────────────

interface TagDef {
  label: string;
  check: (p: PlaceSummaryInput) => boolean;
}

const hasTypeKeyword = (
  p: PlaceSummaryInput,
  keywords: string[],
): boolean =>
  (p.types ?? []).some((t) =>
    keywords.some((k) => t.toLowerCase().includes(k)),
  );

const TAG_DEFS: Record<string, TagDef> = {
  quiet: {
    label: "Quiet",
    check: (p) =>
      (p.userRatingsTotal ?? 999) < 150 ||
      hasTypeKeyword(p, ["cozy", "quiet", "neighborhood gem"]),
  },
  sunny: {
    label: "Sunny",
    check: (p) =>
      p.hasOutdoorSeating === true ||
      hasTypeKeyword(p, [
        "outdoor",
        "natural_feature",
        "sun",
        "light",
        "terrace",
        "rooftop",
      ]),
  },
  remoteWork: {
    label: "Remote Work",
    check: (p) => {
      const openManyDays = (p.openDays?.length ?? 0) >= 6;
      const moderatePopularity =
        (p.userRatingsTotal ?? 0) > 20 && (p.userRatingsTotal ?? 0) < 800;
      return openManyDays || moderatePopularity;
    },
  },
  espressoQuality: {
    label: "Espresso",
    check: (p) =>
      ((p.rating ?? 0) >= 4.4 && (p.priceLevel ?? 0) >= 2) ||
      hasTypeKeyword(p, [
        "specialty coffee",
        "single origin",
        "third wave",
        "roaster",
      ]),
  },
  pastries: {
    label: "Pastries",
    check: (p) =>
      hasTypeKeyword(p, [
        "bakery",
        "restaurant",
        "food",
        "meal_takeaway",
        "brunch",
        "breakfast",
      ]),
  },
  aesthetic: {
    label: "Aesthetic",
    check: (p) =>
      ((p.photosCount ?? 0) >= 5 && (p.rating ?? 0) >= 4.2) ||
      hasTypeKeyword(p, ["design", "minimalist", "aesthetic", "architecture"]),
  },
  outdoorSeating: {
    label: "Outdoor Seating",
    check: (p) => p.hasOutdoorSeating === true,
  },
  handpicked: {
    label: "Hand-picked",
    check: (p) => p.isCurated === true,
  },
};

// ── Template-based paragraph generation ───────────────────

const TEMPLATES: Record<string, string[]> = {
  espressoQuality: [
    "Coffee enthusiasts will find their happy place at {name}, where every shot is pulled with precision and the espresso quality speaks for itself.",
    "{name} takes its coffee seriously — expect expertly dialed shots and beans sourced with obsessive care.",
    "The espresso at {name} is the real draw here: complex, balanced, and consistently excellent.",
  ],
  quiet: [
    "Tucked away from the bustle, {name} offers a rare pocket of calm where you can truly savor your coffee.",
    "{name} is the kind of quiet retreat where conversation flows softly and every sip feels intentional.",
    "Seek out {name} when you need a peaceful corner to unwind — the atmosphere is refreshingly unhurried.",
  ],
  sunny: [
    "Bathed in natural light, {name} feels like a sun-drenched sanctuary — the kind of space that lifts your mood the moment you walk in.",
    "Floor-to-ceiling brightness makes {name} an instant mood-booster, perfect for a morning coffee ritual.",
  ],
  remoteWork: [
    "Laptop-friendly and unhurried, {name} is the sort of place where remote workers settle in for hours of productive focus.",
    "Bring your laptop and linger — {name} has the reliable wifi and relaxed pacing that digital nomads dream of.",
  ],
  pastries: [
    "Pair your coffee with something from the pastry case — {name}'s baked goods are worth the visit alone.",
    "The pastries at {name} are the perfect companion to your coffee, made fresh and impossible to resist.",
  ],
  aesthetic: [
    "Every corner of {name} feels thoughtfully composed, from the warm lighting to the carefully chosen ceramics.",
    "Design lovers will swoon over {name} — it's the kind of photogenic space that lingers in your memory long after the last sip.",
  ],
  outdoorSeating: [
    "On a fine day, {name}'s outdoor seating is the perfect perch for people-watching and slowly savoring your drink.",
    "Grab a seat outside at {name} and let the neighborhood ambiance wash over you with every sip.",
  ],
  handpicked: [
    "{name} is a hand-picked MissBean favorite — the kind of place we'd happily travel across the city for.",
    "Our editors hand-picked {name} for its exceptional character — a space that stays with you long after the last sip.",
  ],
};

function generateParagraph(name: string, matchedTagKeys: string[]): string {
  const sentences: string[] = [];
  const usedKeys = new Set<string>();

  // Collect one sentence per matched tag
  for (const key of matchedTagKeys) {
    const options = TEMPLATES[key];
    if (options && !usedKeys.has(key)) {
      const idx = name.length % options.length;
      sentences.push(options[idx].replace("{name}", name));
      usedKeys.add(key);
    }
  }

  if (sentences.length === 0) {
    sentences.push(
      `${name} is a welcoming spot that brings warmth and good coffee to the neighborhood — the kind of place you'll want to return to again and again.`,
    );
  }

  return sentences.join(" ");
}

// ── Server function ───────────────────────────────────────

export const generateAISummary = createServerFn({ method: "POST" })
  .validator((input: PlaceSummaryInput) => input)
  .handler(
    async ({
      data,
    }: {
      data: PlaceSummaryInput;
    }): Promise<PlaceSummaryOutput> => {
      const matchedTagKeys: string[] = [];

      for (const [key, def] of Object.entries(TAG_DEFS)) {
        if (def.check(data)) {
          matchedTagKeys.push(key);
        }
      }

      const summary = generateParagraph(data.name, matchedTagKeys);
      const tags = matchedTagKeys.map((k) => TAG_DEFS[k].label);

      return { summary, tags };
    },
  );
