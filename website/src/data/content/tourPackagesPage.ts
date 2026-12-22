/* Additional content for the Tour Packages page. */
import type { LineIconName } from "@website/components/layout/LineIcon";

export const PACKAGE_STATS = [
  { value: "12+", label: "Signature Tours" },
  { value: "₱800", label: "Packages From" },
  { value: "100%", label: "Licensed & Insured" },
  { value: "5★", label: "Guest Experience" },
];

export const INCLUSIONS: { icon: LineIconName; label: string }[] = [
  { icon: "van", label: "Hotel pick-up & drop-off" },
  { icon: "ticket", label: "Entrance fees" },
  { icon: "guide", label: "Licensed tour guide" },
  { icon: "boat", label: "Licensed tourist boat" },
  { icon: "lifebuoy", label: "Life vest" },
  { icon: "lunch", label: "Lunch (where applicable)" },
  { icon: "snack", label: "Light snacks" },
  { icon: "firstAid", label: "First aid kit" },
];

export const PRIVATE_TOUR_PERKS = [
  {
    icon: "snorkel",
    title: "Free snorkel & mask",
    description: "Included at no extra cost on every island tour.",
  },
  {
    icon: "drone",
    title: "Complimentary group drone photos",
    description: "An aerial shot of your group against the lagoons — weather permitting.",
  },
] as const satisfies readonly { icon: LineIconName; title: string; description: string }[];

export const BOOKING_TERMS: { title: string; text: string }[] = [
  {
    title: "Rates",
    text: "Per person (PHP/pax), based on joiner/shared tours unless arranged otherwise.",
  },
  {
    title: "Pick-up times",
    text: "Island tours A, B, Ultimate & Super Ultimate 8:00–8:30 AM · Island Escape & Reef and Wrecks 7:00–8:00 AM · Calauit Safari 7:30–8:30 AM · Town Tour 3:00–3:30 PM · Fireflies 5:30–6:00 PM · Dugong 4:00–5:00 AM. Please wait at your hotel lobby.",
  },
  {
    title: '"Or" itineraries',
    text: "Options like Atwayan or Banol Beach depend on weather, tide and coastguard advisories on the day.",
  },
  {
    title: "Weather policy",
    text: "Tours may be rescheduled or rerouted if the coastguard suspends trips — we always offer the best alternative or a new date.",
  },
  {
    title: "Booking confirmation",
    text: "Confirmed once our team contacts you via Viber or WhatsApp and payment arrangements are completed.",
  },
  {
    title: "Special requests",
    text: "Let us know in advance about food allergies, medical conditions or mobility concerns. Bird Watching is an optional add-on to Dugong Watching.",
  },
];
