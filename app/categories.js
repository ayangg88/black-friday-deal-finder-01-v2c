// DealWall category tiles: one tile per aisle of the bazaar. Counts and best
// discounts are computed from deals.js at render time, so the tiles can never
// drift out of sync with the wall below them.

export const CATEGORIES = [
  { key: "Tech", tagline: "Phones, tablets & watches", glyph: "◈" },
  { key: "Audio", tagline: "Earbuds & headphones", glyph: "♪" },
  { key: "TV", tagline: "Big screens, small prices", glyph: "▣" },
  { key: "Gaming", tagline: "Consoles & controllers", glyph: "✚" },
  { key: "Laptops", tagline: "Work & school machines", glyph: "▤" },
  { key: "Home", tagline: "Vacuums & cleaning", glyph: "⌂" },
  { key: "Kitchen", tagline: "Coffee, fryers & mixers", glyph: "♨" },
  { key: "Fashion", tagline: "Luggage & travel", glyph: "✈" },
  { key: "Beauty", tagline: "Hair tools that deliver", glyph: "✿" },
  { key: "Fitness", tagline: "Trackers & smartwatches", glyph: "♥" },
];

export const STORES = ["Amazon", "Best Buy", "Kohl's", "Target", "Walmart"];

export const ENDING_SOON_LABEL = "Ending soon — sale ends Nov 28";
