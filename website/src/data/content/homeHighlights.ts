export interface Highlight {
  title: string;
  description: string;
}

export const WHY_CHOOSE_US: Highlight[] = [
  {
    title: "Trusted Local Expertise",
    description:
      "Benefit from destination knowledge that helps you experience the best of Coron with confidence, convenience, and ease.",
  },
  {
    title: "Personalized Travel Experiences",
    description:
      "From romantic escapes to family trips and barkada adventures, every journey can be tailored to your travel goals.",
  },
  {
    title: "Affordable and Flexible Packages",
    description:
      "Enjoy travel options designed to match different budgets while maintaining quality, comfort, and memorable experiences.",
  },
  {
    title: "Professional Customer Service",
    description:
      "Expect warm assistance, clear communication, and dependable support before, during, and after your trip.",
  },
  {
    title: "Unforgettable Island Adventures",
    description:
      "Explore lagoons, beaches, coral gardens, snorkeling spots, and scenic island views that define Coron’s beauty.",
  },
  {
    title: "Adventure, Relaxation, and Paradise",
    description:
      "Whether you seek adventure, romance, family bonding, or pure relaxation, Coron offers a truly unforgettable destination.",
  },
];

export const VIDEO_SHOWCASE = [
  {
    video: "videos/coron-island.mp4",
    title: "Experience the Wonders of Coron",
    description:
      "From hidden lagoons and world-famous lakes to vibrant coral reefs and unforgettable sunsets, every moment in Coron becomes a memory worth keeping.",
  },
  {
    video: "videos/drone-view.mp4",
    title: "Travel in Comfort, Explore with Confidence",
    description:
      "At AiLove Travel and Tours, we help transform ordinary vacations into extraordinary island adventures through thoughtful planning and local insight.",
  },
] as const;
