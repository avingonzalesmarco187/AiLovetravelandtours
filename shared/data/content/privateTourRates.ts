import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";

/*
  Private tour prices in pesos for the whole group, by group size. The site uses this list until
  prices are managed in the dashboard, see ailovecommandcenter/backend/README.md.
*/
export const PRIVATE_TOUR_RATES: PrivateTourRate[] = [
  {
    id: "coron-town-tour",
    tour: "Coron Town Tour",
    ratesPerPax: {
      "1 pax": 3700,
      "2-3 pax": 2500,
      "4-5 pax": 1900,
      "6-8 pax": 1800,
      "9-10 pax": 1600,
    },
  },
  {
    id: "coron-island-tour-a",
    tour: "Coron Island Tour A",
    ratesPerPax: {
      "1 pax": 6100,
      "2-3 pax": 3800,
      "4-5 pax": 2900,
      "6-8 pax": 2600,
      "9-10 pax": 2400,
    },
  },
  {
    id: "coron-island-tour-b",
    tour: "Coron Island Tour B",
    ratesPerPax: {
      "1 pax": 6200,
      "2-3 pax": 4000,
      "4-5 pax": 3100,
      "6-8 pax": 2700,
      "9-10 pax": 2500,
    },
  },
  {
    id: "escapade-tour",
    tour: "Escapade Tour",
    ratesPerPax: {
      "1 pax": 6850,
      "2-3 pax": 4550,
      "4-5 pax": 3300,
      "6-8 pax": 2900,
      "9-10 pax": 2700,
    },
  },
  {
    id: "reef-and-wrecks",
    tour: "Reef & Wrecks",
    ratesPerPax: {
      "1 pax": 6850,
      "2-3 pax": 4550,
      "4-5 pax": 3300,
      "6-8 pax": 2900,
      "9-10 pax": 2700,
    },
  },
  {
    id: "ultimate-tour",
    tour: "Ultimate Tour",
    isBestValue: true,
    ratesPerPax: {
      "1 pax": 6850,
      "2-3 pax": 4550,
      "4-5 pax": 3300,
      "6-8 pax": 2900,
      "9-10 pax": 2700,
    },
  },
  {
    id: "super-ultimate",
    tour: "Super Ultimate",
    ratesPerPax: {
      "1 pax": 7000,
      "2-3 pax": 4750,
      "4-5 pax": 3500,
      "6-8 pax": 3100,
      "9-10 pax": 2900,
    },
  },
  {
    id: "calauit-safari-tour",
    tour: "Calauit Safari Tour",
    ratesPerPax: {
      "1 pax": 12300,
      "2-3 pax": 7600,
      "4-5 pax": 4900,
      "6-8 pax": 4100,
      "9-10 pax": 3800,
    },
  },
];

export const PRIVATE_TOUR_INCLUSIONS = [
  "Semi-buffet lunch",
  "Purified drinking water",
  "All island entrance fees",
  "Complimentary pick-up & drop-off around Coron town hotels",
];

export const PRIVATE_TOUR_EXCLUSIONS: { item: string; note?: string }[] = [
  { item: "GoPro rental" },
  { item: "Kayak" },
  { item: "Mask and snorkel", note: "free on island tours, see Perks" },
  { item: "Aqua shoes" },
  { item: "Fins" },
  { item: "Towel (available for rent)" },
];
