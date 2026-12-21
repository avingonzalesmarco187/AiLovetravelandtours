import type { LineIconName } from "@website/components/layout/LineIcon";

export interface Highlight {
  icon: LineIconName;
  title: string;
  description: string;
}

export const HOME_STATS = [
  { value: "5.0 ★", label: "Google rating" },
  { value: "12+", label: "Signature tours" },
  { value: "₱800", label: "Tours from" },
];

export const WHY_CHOOSE_US: Highlight[] = [
  {
    icon: "pin",
    title: "Trusted Local Expertise",
    description: "Destination know-how that shows you the best of Coron with confidence and ease.",
  },
  {
    icon: "heart",
    title: "Personalized Travel Experiences",
    description: "Romantic escapes, family trips or barkada adventures — tailored to your goals.",
  },
  {
    icon: "tag",
    title: "Affordable and Flexible Packages",
    description: "Options for every budget without compromising quality or comfort.",
  },
  {
    icon: "headset",
    title: "Professional Customer Service",
    description: "Warm, clear and dependable support before, during and after your trip.",
  },
  {
    icon: "compass",
    title: "Unforgettable Island Adventures",
    description: "Lagoons, beaches, coral gardens and snorkeling spots that define Coron.",
  },
  {
    icon: "palm",
    title: "Adventure, Relaxation and Paradise",
    description: "Adventure, romance, family bonding or pure rest — Coron has it all.",
  },
];

/* The tours shown on the home page, in this order. Phones show the first two. */
export const POPULAR_PACKAGE_IDS = ["super-ultimate", "coron-a", "reef-wrecks"] as const;
