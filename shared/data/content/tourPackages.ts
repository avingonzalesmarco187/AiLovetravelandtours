import type { TourPackage, TourPhoto } from "@shared/domain/entities/TourPackage";

/*
  Built-in tour packages: prices, stops, descriptions and photos. Photos are stored in
  public/images/packages/.
*/

/* Shorthand, for example photo("kayangan-lake.jpg", "Kayangan Lake"). */
function photo(file: string, caption: string): TourPhoto {
  return { src: `images/packages/${file}`, caption };
}

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: "coron-a",
    name: "Coron Island Tour A",
    pricePerPax: 1200,
    pickupWindow: "8:00 AM – 8:30 AM",
    duration: "Full-Day Island Tour",
    description:
      "The classic Coron sampler — swim in the legendary Kayangan Lake, relax on postcard beaches and snorkel two thriving coral gardens.",
    stops: [
      "Kayangan Lake",
      "CYC Beach",
      "Las Islas de Coral Garden",
      "Reef Garden",
      "Green Lagoon",
      "Sunset Beach",
    ],
    photos: [
      photo("kayangan-lake.jpg", "Kayangan Lake"),
      photo("cyc-beach.jpg", "CYC Beach"),
      photo("las-islas-de-coral.jpg", "Las Islas de Coral Garden"),
      photo("reef-garden.jpg", "Reef Garden"),
      photo("green-lagoon.jpg", "Green Lagoon"),
      photo("sunset-beach.jpg", "Sunset Beach"),
    ],
  },
  {
    id: "coron-b",
    name: "Coron Island Tour B",
    pricePerPax: 1400,
    pickupWindow: "8:00 AM – 8:30 AM",
    duration: "Full-Day Island Tour",
    description:
      "Dive deeper into Coron's magic — the mystical Barracuda Lake, the iconic Twin Lagoon and a sunken WWII Skeleton Wreck.",
    stops: ["Barracuda Lake", "Smith Beach", "Twin Lagoon", "Skeleton Wreck", "Coral Garden"],
    photos: [
      photo("barracuda-lake.jpg", "Barracuda Lake"),
      photo("smith-beach.jpg", "Smith Beach"),
      photo("twin-lagoon.jpg", "Twin Lagoon"),
      photo("skeleton-wreck.jpg", "Skeleton Wreck"),
      photo("coral-garden.jpg", "Coral Garden"),
    ],
  },
  {
    id: "coron-c",
    name: "Coron Ultimate Tour",
    pricePerPax: 1700,
    pickupWindow: "8:00 AM – 8:30 AM",
    duration: "Full-Day Island Tour",
    description:
      "The best of both worlds — Kayangan Lake AND Twin Lagoon in one perfectly paced day, plus wrecks, reefs and beach time.",
    stops: [
      "Kayangan Lake",
      "Twin Lagoon",
      "Las Islas de Coral",
      "Skeleton Wreck",
      "Sunset Beach",
      "CYC Beach",
      "Reef Garden",
      "Barracuda Lake (Optional 200/pax)",
    ],
    photos: [
      photo("kayangan-lake.jpg", "Kayangan Lake"),
      photo("twin-lagoon.jpg", "Twin Lagoon"),
      photo("las-islas-de-coral.jpg", "Las Islas de Coral"),
      photo("skeleton-wreck.jpg", "Skeleton Wreck"),
      photo("sunset-beach.jpg", "Sunset Beach"),
      photo("cyc-beach.jpg", "CYC Beach"),
      photo("reef-garden.jpg", "Reef Garden"),
    ],
  },
  {
    id: "super-ultimate",
    name: "Super Ultimate Tour",
    pricePerPax: 1900,
    pickupWindow: "8:00 AM – 8:30 AM",
    duration: "Full-Day Grand Tour",
    badge: "Best Seller",
    description:
      "Our #1 guest favorite — every must-see spot in Coron packed into one epic, unforgettable day. If you only have one day, make it this one.",
    stops: [
      "Kayangan Lake",
      "Barracuda Lake",
      "Twin Lagoon",
      "Skeleton Wreck",
      "Atwayan Beach or Banol Beach",
      "Siete Picados or Las Islas de Coral",
      "CYC Beach",
    ],
    photos: [
      photo("kayangan-lake.jpg", "Kayangan Lake"),
      photo("barracuda-lake.jpg", "Barracuda Lake"),
      photo("twin-lagoon.jpg", "Twin Lagoon"),
      photo("skeleton-wreck.jpg", "Skeleton Wreck"),
      photo("atwayan-beach.jpg", "Atwayan Beach or Banol Beach"),
      photo("siete-pecados.jpg", "Siete Picados or Las Islas de Coral"),
      photo("cyc-beach.jpg", "CYC Beach"),
    ],
  },
  {
    id: "escape-e",
    name: "Island Escape Tour E",
    pricePerPax: 1600,
    pickupWindow: "7:00 AM – 8:00 AM",
    duration: "Full-Day Beach Escape",
    description:
      "Trade the crowds for powder-white sand — a laid-back day of pure beach bliss across three stunning islands.",
    stops: ["Malcapuya Island", "Coco Beach", "Ditaytayan Island"],
    photos: [
      photo("malcapuya-island.jpg", "Malcapuya Island"),
      photo("coco-beach.jpg", "Coco Beach"),
      photo("ditaytayan-island.jpg", "Ditaytayan Island"),
    ],
  },
  {
    id: "escape",
    name: "Island Escape Tour",
    pricePerPax: 1700,
    pickupWindow: "7:00 AM – 8:00 AM",
    duration: "Full-Day Beach Escape",
    description:
      "Three of Coron's dreamiest islands in one blissful day — including the famous golden sandbar of Ditaytayan.",
    stops: ["Malcapuya Island", "Banana Island", "Bulog Dos Island"],
    photos: [
      photo("malcapuya-island.jpg", "Malcapuya Island"),
      photo("banana-island.jpg", "Banana Island"),
      photo("bulog-dos-island.jpg", "Bulog Dos Island"),
    ],
  },
  {
    id: "reef-wrecks",
    name: "Reef and Wrecks Tours",
    pricePerPax: 1700,
    pickupWindow: "7:00 AM – 8:00 AM",
    duration: "Full-Day Snorkel Adventure",
    description:
      "A snorkeler's paradise — glide over WWII shipwrecks and technicolor coral gardens teeming with marine life.",
    stops: ["Pass Island", "Lusong Gunboat", "Lusong Coral Garden", "East Tangat Wreck"],
    photos: [
      photo("pass-island.jpg", "Pass Island"),
      photo("lusong-gunboat.jpg", "Lusong Gunboat"),
      photo("lusong-coral-garden.jpg", "Lusong Coral Garden"),
      photo("east-tangat-wreck.jpg", "East Tangat Wreck"),
    ],
  },
  {
    id: "calauit-a",
    name: "Calauit Safari Tour A",
    pricePerPax: 2700,
    pickupWindow: "7:30 AM – 8:30 AM",
    duration: "Full-Day Safari & Beach",
    description:
      "Africa meets Palawan — meet giraffes and zebras at Calauit Wildlife Sanctuary, then cool off at beautiful Ocam-Ocam Beach.",
    stops: ["Calauit Wildlife Sanctuary", "Ocam-Ocam", "Busuanga Town Proper", "Malbato Church"],
    photos: [
      photo("calauit-wildlife-sanctuary.jpg", "Calauit Wildlife Sanctuary"),
      photo("ocam-ocam-beach.jpg", "Ocam-Ocam"),
      photo("busuanga-town.jpg", "Busuanga Town Proper"),
      photo("malbato-church.jpg", "Malbato Church"),
    ],
  },
  {
    id: "calauit-b",
    name: "Calauit Safari Tour B",
    pricePerPax: 2700,
    pickupWindow: "7:30 AM – 8:30 AM",
    duration: "Full-Day Safari & Beach",
    description:
      "The safari adventure with a twist — wildlife encounters at Calauit plus the dramatic dark sands and cliffs of Black Island.",
    stops: ["Calauit Wildlife Sanctuary", "Black Island", "Busuanga Town Proper", "Malbato Church"],
    photos: [
      photo("calauit-wildlife-sanctuary.jpg", "Calauit Wildlife Sanctuary"),
      photo("black-island.jpg", "Black Island"),
      photo("busuanga-town.jpg", "Busuanga Town Proper"),
      photo("malbato-church.jpg", "Malbato Church"),
    ],
  },
  {
    id: "town-proper",
    name: "Coron Town Proper",
    pricePerPax: 800,
    pickupWindow: "3:00 PM – 3:30 PM",
    duration: "Half-Day Town Tour",
    description:
      "Discover Coron beyond the islands — sunset views from Mt. Tapyas, a soothing soak at Maquinit Hot Spring, and local culture in between.",
    stops: [
      "Lualhati Park",
      "Souvenir Shop",
      "Cashew Factory",
      "Mt. Tapyas View Deck",
      "St. Augustine Church",
      "Maquinit Hot Spring",
    ],
    photos: [
      photo("lualhati-park.jpg", "Lualhati Park"),
      photo("souvenir-shop.jpg", "Souvenir Shop"),
      photo("cashew-factory.jpg", "Cashew Factory"),
      photo("mt-tapyas.jpg", "Mt. Tapyas View Deck"),
      photo("st-augustine-church.jpg", "St. Augustine Church"),
      photo("maquinit-hot-spring.jpg", "Maquinit Hot Spring"),
    ],
  },
  {
    id: "fireflies",
    name: "Glittering Firefly's",
    pricePerPax: 1200,
    pickupWindow: "5:30 PM – 6:00 PM",
    duration: "Evening Tour",
    description:
      "A magical evening you'll never forget — thousands of fireflies sparkling over the mangrove forest, capped with dinner on a floating restaurant.",
    stops: ["Mangrove Forest Park", "Floating Restaurant"],
    photos: [
      photo("mangrove-forest.jpg", "Mangrove Forest Park"),
      photo("floating-restaurant.jpg", "Floating Restaurant"),
    ],
  },
  {
    id: "dugong",
    name: "Dugong Watching",
    pricePerPax: 5500,
    pickupWindow: "4:00 AM – 5:00 AM",
    duration: "Sunrise Wildlife Encounter",
    description:
      "A once-in-a-lifetime sunrise encounter with the gentle dugong (sea cow) in its natural habitat — with optional bird watching for nature lovers.",
    stops: ["Dugong Watching Experience", "Bird Watching (Optional)"],
    photos: [
      photo("dugong-1.jpg", "Dugong Watching Experience"),
      photo("dugong-2.jpg", "Bird Watching (Optional)"),
      photo("dugong-3.jpg", "Dugong Watching"),
      photo("dugong-4.jpg", "Dugong Watching"),
      photo("dugong-5.jpg", "Dugong Watching"),
    ],
  },
];
