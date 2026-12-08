export interface IconLabel {
  icon: string;
  label: string;
}

export interface VanOffer {
  title: string;
  image: string;
  imageAlt: string;
  price: number;
  priceUnit: string;
  badge?: string;
  routes: IconLabel[];
  features: IconLabel[];
}

export interface ExtraService {
  icon: string;
  title: string;
  image: string;
  imageAlt: string;
  description: string;
}

const VAN_FEATURES: IconLabel[] = [
  { icon: "🛋", label: "Comfortable Ride" },
  { icon: "❄", label: "Air-conditioned" },
  { icon: "🧑‍✈️", label: "Professional Driver" },
];

export const VAN_OFFERS: VanOffer[] = [
  {
    title: "Shared Van Transportation",
    image: "images/offers/shared-van.jpg",
    imageAlt: "Luxury passenger van ready for airport transfer",
    price: 300,
    priceUnit: "per person",
    routes: [
      { icon: "✈", label: "Airport → Coron Town" },
      { icon: "🏙", label: "Coron Town → Airport" },
    ],
    features: VAN_FEATURES,
  },
  {
    title: "Exclusive Private Van",
    image: "images/offers/private-van.jpg",
    imageAlt: "Exclusive private van for luxury transportation",
    price: 2500,
    priceUnit: "one way",
    badge: "Private Service",
    routes: [
      { icon: "🔒", label: "Private transportation" },
      { icon: "✈", label: "Airport ↔ Coron Town" },
    ],
    features: VAN_FEATURES,
  },
];

export const FERRY_OFFER = {
  title: "Fast Ferry Ticket",
  image: "images/offers/ferry-to-el-nido.jpg",
  imageAlt: "Fast ferry boat sailing across turquoise waters",
  from: "Coron, Palawan",
  to: "El Nido, Palawan",
  features: [
    { icon: "🚤", label: "Fast Ferry" },
    { icon: "💺", label: "Comfortable Seats" },
    { icon: "🛟", label: "Safe Travel" },
  ] satisfies IconLabel[],
};

export const EXTRA_SERVICES: ExtraService[] = [
  {
    icon: "🏨",
    title: "Hotel Booking",
    image: "images/offers/hotel-booking.jpg",
    imageAlt: "Elegant hotel room with premium amenities",
    description:
      "From cozy island inns to premium resorts — we reserve the perfect stay that matches your style and budget.",
  },
  {
    icon: "💆",
    title: "Massage Services",
    image: "images/offers/massage.jpg",
    imageAlt: "Relaxing massage spa treatment",
    description:
      "Unwind after a day of island hopping with soothing, professional massage treatments delivered with a relaxing island touch.",
  },
  {
    icon: "🛵",
    title: "Motorcycle Rental",
    image: "images/offers/motorcycle-rental.jpg",
    imageAlt: "Motorcycle ready for island rental",
    description:
      "Explore Coron at your own pace. Well-maintained motorcycles for rent — freedom and adventure on two wheels.",
  },
];
