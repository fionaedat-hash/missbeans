export interface Cafe {
  id: string;
  name: string;
  neighborhood: string;
  city: string;
  shortDescription: string;
  longDescription: string;
  tags: string[];
  imageUrl: string;
  hours: string;
  wifi: "Fast" | "Okay" | "None";
  seating: string;
  roastStyle: string;
  lat: number;
  lng: number;
  isPremium?: boolean;
  /** Google-style rating (0–5). Optional — set when real data is available. */
  rating?: number;
  /** Number of reviews behind the rating. Optional. */
  reviewCount?: number;
  /** Public phone number. Optional — the contact row hides when absent. */
  phone?: string;
  /** Official website. Optional — the contact row hides when absent. */
  website?: string;
  /** Human-readable distance string ("0.8 mi"). Optional. */
  distance?: string;
}

export const cafes: Cafe[] = [
  {
    id: "sey-coffee",
    name: "Sey Coffee",
    neighborhood: "Bushwick",
    city: "New York",
    shortDescription:
      "A sun-drenched minimalist roastery with some of the finest single-origin pours in Brooklyn.",
    longDescription:
      "Sey Coffee occupies a former warehouse on a quiet Bushwick side street, where floor-to-ceiling windows flood the stark white interior with northeastern light. The space is monastic in its restraint: white walls, blonde wood, and a single dramatic fiddle-leaf fig anchoring the room. Their rotating selection of single-origin coffees — roasted on-site — draws enthusiasts from across the boroughs, and the baristas pour with a quiet precision that matches the setting perfectly.",
    tags: ["Specialty Coffee", "Natural Light", "Minimalist"],
    imageUrl:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&h=600&fit=crop",
    website: "https://seycoffee.com",
    hours: "Mon–Fri 7am–5pm, Sat–Sun 8am–6pm",
    wifi: "Fast",
    seating: "Ample",
    roastStyle: "Nordic light",
    lat: 40.7061,
    lng: -73.9245,
  },
  {
    id: "coffee-collective",
    name: "Coffee Collective",
    neighborhood: "Nørrebro",
    city: "Copenhagen",
    shortDescription:
      "Pioneering direct-trade roaster in a sunlit corner space — Danish design meets exceptional brews.",
    longDescription:
      "Coffee Collective's Nørrebro location is a masterclass in Danish design thinking applied to coffee. The corner building is washed in soft northern light, with warm oak counters, sculptural ceramic cups, and not a single detail left to chance. Founders Klaus Thomsen and Peter Dupont helped define the direct-trade movement, visiting every farm they source from — and the transparency carries through to the cup. Their espresso is consistently sweet and balanced, a reflection of obsessive sourcing and a refusal to compromise.",
    tags: ["Direct Trade", "Sustainable", "Design"],
    imageUrl:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&h=600&fit=crop",
    website: "https://coffeecollective.dk",
    hours: "Mon–Fri 7am–7pm, Sat–Sun 8am–7pm",
    wifi: "Okay",
    seating: "Limited",
    roastStyle: "Nordic light",
    lat: 55.6929,
    lng: 12.5543,
  },
  {
    id: "onibus-coffee",
    name: "Onibus Coffee",
    neighborhood: "Nakameguro",
    city: "Tokyo",
    shortDescription:
      "A tiny neighborhood gem tucked beside the canal, serving meticulously prepared single-origin coffee.",
    longDescription:
      "Tucked beside the cherry-tree-lined Meguro canal, Onibus Coffee's Nakameguro shop occupies a converted two-story house that feels more like visiting a friend's kitchen than a cafe. The wooden staircase creaks gently underfoot, and the aroma of freshly ground beans drifts from the compact bar downstairs. Owner Atsushi Sakao's dedication to single-origin coffees is uncompromising — each cup is prepared with the deliberate, unhurried care of a tea ceremony. Grab a bench on the rooftop terrace during sakura season and you'll understand why this tiny spot has a global reputation.",
    tags: ["Single Origin", "Neighborhood Gem", "Cozy"],
    imageUrl:
      "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800&h=600&fit=crop",
    website: "https://onibuscoffee.com",
    hours: "Tue–Sun 9am–6pm, Closed Mon",
    wifi: "None",
    seating: "Limited",
    roastStyle: "Medium-light",
    lat: 35.6437,
    lng: 139.6991,
  },
  {
    id: "prufrock-coffee",
    name: "Prufrock Coffee",
    neighborhood: "Leather Lane",
    city: "London",
    shortDescription:
      "World-champion baristas, a training lab upstairs, and perfectly dialed espresso in a heritage building.",
    longDescription:
      "Founded by 2009 World Barista Champion Gwilym Davies and now owned by 2007 champion James Hoffmann, Prufrock is something of a pilgrimage site for the coffee-obsessed. The Leather Lane shop occupies the ground floor of a Victorian building, with a dedicated training lab upstairs where baristas hone their craft. The espresso is unfailingly dialed in — rich and complex, served with the kind of unpretentious warmth that puts first-timers at ease as much as it satisfies the most demanding palates. Weekday lunch hours bring a lively spillover from the nearby market stalls, but the energy only adds to the charm.",
    tags: ["World Champions", "Training Lab", "Iconic"],
    imageUrl:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&h=600&fit=crop",
    website: "https://prufrockcoffee.com",
    hours: "Mon–Fri 7am–5pm, Sat–Sun 9am–5pm",
    wifi: "Fast",
    seating: "Communal table",
    roastStyle: "Medium",
    lat: 51.5195,
    lng: -0.1093,
  },
  {
    id: "proud-mary",
    name: "Proud Mary",
    neighborhood: "Alberta Arts",
    city: "Portland",
    shortDescription:
      "Australian-born brunch and specialty coffee institution in a vibrant, sun-drenched warehouse space.",
    longDescription:
      "Melbourne-born Proud Mary brought its electric energy to Portland's Alberta Arts district and never looked back. The cavernous warehouse space hums with conversation, the clatter of plates, and the near-constant whir of La Marzocco machines. The menu is legendary: ricotta hotcakes and avocado toast that rival the coffee — which, given their rotating lineup of single origins and a house blend that's become a West Coast benchmark, is saying something. Come hungry, stay for the people-watching, and leave already planning your return.",
    tags: ["Brunch", "Specialty Coffee", "Vibrant"],
    imageUrl:
      "https://images.unsplash.com/photo-1559305616-3f99cd43e353?w=800&h=600&fit=crop",
    website: "https://proudmarycoffee.com",
    hours: "Daily 7am–3pm",
    wifi: "Okay",
    seating: "Ample",
    roastStyle: "Medium-dark",
    lat: 45.5231,
    lng: -122.6765,
  },
  {
    id: "the-barn",
    name: "The Barn",
    isPremium: true,
    neighborhood: "Mitte",
    city: "Berlin",
    shortDescription:
      "Third-wave pioneers in a restrained, gallery-like space — every bean traceable to the farm.",
    longDescription:
      "The Barn's Mitte flagship is the kind of space that makes you lower your voice instinctively: concrete floors, clean white walls, and an almost monastic stillness that puts all the focus on what's in the cup. Founder Ralf Rüller helped define Berlin's third-wave scene, and his commitment to traceability is absolute — every coffee comes with a card detailing the farm, altitude, varietal, and harvest date. Their filter brews are exceptional, clean and tea-like, and the baristas are happy to guide you through the origin list. Espresso is served without sugar, milk, or to-go cups. The Barn has opinions — and the quality backs them up.",
    tags: ["Third Wave", "Minimalist", "Traceable"],
    imageUrl:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=600&fit=crop",
    website: "https://thebarn.de",
    hours: "Mon–Fri 8am–6pm, Sat–Sun 10am–6pm",
    wifi: "None",
    seating: "Limited",
    roastStyle: "Nordic light",
    lat: 52.5285,
    lng: 13.4078,
  },
  {
    id: "cafe-de-flore",
    name: "Café de Flore",
    isPremium: true,
    neighborhood: "Saint-Germain-des-Prés",
    city: "Paris",
    shortDescription:
      "The legendary Left Bank institution — Art Deco interiors and the finest people-watching in Paris.",
    longDescription:
      "Since 1887, Café de Flore has been the living room of the Left Bank's intellectual and artistic set. Simone de Beauvoir and Jean-Paul Sartre wrote here; today's patrons still settle into the red banquettes beneath gleaming Art Deco mirrors for a café crème and a front-row seat to Saint-Germain-des-Prés life. The waiters, in their crisp white aprons, move with practiced efficiency. Yes, it's a destination — and prices reflect it — but the ritual is unparalleled. Sit on the heated terrace, order an espresso and a croissant, and watch Paris unfold. Some traditions earn their reputation.",
    tags: ["Historic", "People Watching", "Classic"],
    imageUrl:
      "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=800&h=600&fit=crop",
    website: "https://cafedeflore.fr",
    hours: "Daily 7:30am–1:30am",
    wifi: "None",
    seating: "Ample",
    roastStyle: "Medium-dark",
    lat: 48.854,
    lng: 2.3324,
  },
];

/** Top 4 cafes to feature on the landing page. */
export const featuredCafes = cafes.slice(0, 4);
