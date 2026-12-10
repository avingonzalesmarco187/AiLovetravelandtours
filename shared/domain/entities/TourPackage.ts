/* One photo in a package slideshow. */
export interface TourPhoto {
  /* Path inside /public, like images/packages/kayangan-lake.jpg. */
  src: string;
  caption: string;
}

/* A joiner (shared) tour package, priced per person. */
export interface TourPackage {
  id: string;
  name: string;
  /* Price per person in pesos. */
  pricePerPax: number;
  pickupWindow: string;
  duration: string;
  badge?: string;
  description: string;
  /* Stops in the order we visit them. */
  stops: string[];
  photos: TourPhoto[];
}

/* What's included in every tour. */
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
