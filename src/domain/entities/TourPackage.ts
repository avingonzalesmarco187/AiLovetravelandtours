/** A photo in a package's slideshow. */
export interface TourPhoto {
  /** Path inside /public, e.g. "images/packages/kayangan-lake.jpg". */
  src: string;
  caption: string;
}

/** A joiner (shared) tour package, priced per person. */
export interface TourPackage {
  id: string;
  name: string;
  /** Price per person in Philippine pesos. */
  pricePerPax: number;
  pickupWindow: string;
  duration: string;
  badge?: string;
  description: string;
  /** Itinerary, in visiting order. */
  stops: string[];
  photos: TourPhoto[];
}

/** Items included in every tour. */
export const STANDARD_INCLUSIONS = [
  "Pick-up & Drop-off (Hotel)",
  "Entrance Fees",
  "Licensed Tour Guide",
  "Licensed Tourist Boat",
  "Life Vest",
  "Lunch (where applicable)",
  "Light Snacks",
  "First Aid Kit",
] as const;
