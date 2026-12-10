import type { Destination } from "@shared/domain/entities/Destination";

export const DESTINATIONS: Destination[] = [
  {
    id: "kayangan-lake",
    name: "Kayangan Lake",
    image: "images/destinations/kayangan-lake.jpg",
    description:
      "Famous for its crystal-clear waters and postcard-perfect viewpoint, Kayangan Lake is one of Coron’s most celebrated attractions. The lake is surrounded by dramatic limestone formations and offers a calm, refreshing swimming experience.",
    highlights: ["Clear Waters", "Iconic Viewpoint", "Scenic Swim"],
  },
  {
    id: "barracuda-lake",
    name: "Barracuda Lake",
    image: "images/destinations/barracuda-lake.jpg",
    description:
      "Barracuda Lake is known for its unique thermocline layers and dramatic underwater rock formations. It is especially popular among divers and adventurous travelers seeking a different kind of freshwater experience.",
    highlights: ["Thermocline Layers", "Diving Spot", "Limestone Cliffs"],
  },
  {
    id: "twin-lagoon",
    name: "Twin Lagoon",
    image: "images/destinations/twin-lagoon.webp",
    description:
      "Twin Lagoon is one of Coron's most iconic attractions, known for its turquoise waters and hidden lagoon setting. Surrounded by towering cliffs, it offers an enchanting and peaceful island escape.",
    highlights: ["Turquoise Waters", "Hidden Lagoon", "Iconic Attraction"],
  },
  {
    id: "siete-pecados-marine-park",
    name: "Siete Pecados Marine Park",
    image: "images/destinations/siete-pecados.jpg",
    description:
      "Siete Pecados Marine Park is one of the best snorkeling sites in Coron, known for colorful coral reefs and abundant marine life. It is an excellent destination for underwater exploration and reef appreciation.",
    highlights: ["Coral Reefs", "Marine Biodiversity", "Snorkeling"],
  },
  {
    id: "coron-beaches",
    name: "Coron Beaches",
    image: "images/destinations/coron-beaches.jpg",
    description:
      "Coron's beaches offer white sand, island hopping adventures, and moments of pure relaxation. Whether you want to swim, unwind, or enjoy scenic coastal views, Coron's beach stops complete the tropical paradise experience.",
    highlights: ["White Sand", "Island Hopping", "Relaxation"],
  },
];
