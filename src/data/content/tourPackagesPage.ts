/** Supporting content for the Tour Packages page. */

export const PACKAGE_STATS = [
  { value: "12+", label: "Signature Tours" },
  { value: "₱800", label: "Packages From" },
  { value: "100%", label: "Licensed & Insured" },
  { value: "5★", label: "Guest Experience" },
];

export const PACKAGE_PROMISES = [
  {
    title: "Hotel Pick-up & Drop-off",
    description: "Door-to-door convenience on every single tour — no taxis, no stress.",
  },
  {
    title: "All-Inclusive Rates",
    description: "Entrance fees, licensed guide, tourist boat, lunch & snacks already included.",
  },
  {
    title: "Safety First, Always",
    description: "Life vests, first aid kits and licensed crews on every departure.",
  },
];

export const INCLUSION_TAGS = [
  "🚐 Pick-up & Drop-off (Hotel)",
  "🎟️ Entrance Fees",
  "🧭 Licensed Tour Guide",
  "⛵ Licensed Tourist Boat",
  "🦺 Life Vest",
  "🍱 Lunch (where applicable)",
  "🍪 Light Snacks",
  "⛑️ First Aid Kit",
];

export const CORON_CHECKLIST = [
  "Swim in Kayangan Lake — famed as one of the cleanest lakes in Asia",
  "Drift between the limestone walls of the breathtaking Twin Lagoon",
  "Snorkel vibrant coral gardens and historic WWII shipwrecks",
  "Meet giraffes and zebras at the one-of-a-kind Calauit Wildlife Sanctuary",
  "End your day with glittering fireflies over the mangrove forest",
];

export const PRIVATE_TOUR_PERKS = [
  {
    icon: "snorkel",
    title: "Free snorkel & mask",
    description:
      "Included at no extra cost on every island tour, so you're in the water within minutes of arriving.",
  },
  {
    icon: "drone",
    title: "Complimentary group drone photos",
    description:
      "An aerial shot of your group against the lagoons, ours to capture and yours to keep, weather and flight conditions permitting.",
  },
] as const;

export const BOOKING_TERMS: { title: string; text: string }[] = [
  {
    title: "Rates are per person (php/Pax)",
    text: "and based on joiner/shared tour arrangements unless otherwise arranged.",
  },
  {
    title: "Pick-up times:",
    text: "Island tours A, B, Ultimate C & Super Ultimate — 8:00 AM-8:30 AM · Island Escape & Reef and Wrecks — 7:00 AM-8:00 AM · Calauit Safari A & B — 7:30 AM-8:30 AM · Coron Town Proper — 3:00 PM-3:30 PM · Glittering Firefly's — 5:30 PM-6:00 PM · Dugong Watching — 4:00 AM-5:00 AM. Please be ready at your hotel lobby within your pick-up window.",
  },
  {
    title: 'Itineraries with "or" options',
    text: "(e.g., Atwayan Beach or Banol Beach, Skeleton Wreck or Malwaway Reef, Siete Picados or Las Islas de Coral) depend on weather, tide and coastguard advisories on the day of the tour.",
  },
  {
    title: "Weather policy:",
    text: "Tours may be rescheduled or rerouted for your safety if the coastguard suspends trips. We will always offer the best available alternative or a new date.",
  },
  {
    title: "Booking confirmation:",
    text: "Your reservation is confirmed once our team contacts you via your preferred method (Viber or WhatsApp) and payment arrangements are completed.",
  },
  {
    title: "Please advise us in advance",
    text: "of any food allergies, medical conditions or mobility concerns so we can prepare accordingly.",
  },
  {
    title: "Optional add-on:",
    text: "Bird Watching is available as an optional activity on the Dugong Watching tour.",
  },
];
