import type {
  ExtraService,
  FerryOffer,
  IconLabel,
  Offer,
  VanOffer,
} from "@shared/domain/entities/Offer";

/*
  Built-in offers. The Offers page uses this list until offers are managed in the dashboard
  (Supabase), see ailovecommandcenter/backend/README.md. Photos are stored in public/images/offers/.
*/

const VAN_FEATURES: IconLabel[] = [
  { icon: "🛋", label: "Comfortable Ride" },
  { icon: "❄", label: "Air-conditioned" },
  { icon: "🧑‍✈️", label: "Professional Driver" },
];

const VAN_OFFERS: VanOffer[] = [
  {
    kind: "van",
    id: "shared-van",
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
    kind: "van",
    id: "private-van",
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

const FERRY_OFFERS: FerryOffer[] = [
  {
    kind: "ferry",
    id: "ferry-coron-el-nido",
    title: "Fast Ferry Ticket",
    image: "images/offers/ferry-to-el-nido.jpg",
    imageAlt: "Fast ferry boat sailing across turquoise waters",
    from: "Coron, Palawan",
    to: "El Nido, Palawan",
    features: [
      { icon: "🚤", label: "Fast Ferry" },
      { icon: "💺", label: "Comfortable Seats" },
      { icon: "🛟", label: "Safe Travel" },
    ],
  },
];

const EXTRA_SERVICES: ExtraService[] = [
  {
    kind: "extra",
    id: "hotel-booking",
    icon: "🏨",
    title: "Hotel Booking",
    image: "images/offers/hotel-booking.jpg",
    imageAlt: "Elegant hotel room with premium amenities",
    description:
      "From cozy island inns to premium resorts — we reserve the perfect stay that matches your style and budget.",
  },
  {
    kind: "extra",
    id: "massage",
    icon: "💆",
    title: "Massage Services",
    image: "images/offers/massage.jpg",
    imageAlt: "Relaxing massage spa treatment",
    description:
      "Unwind after a day of island hopping with soothing, professional massage treatments delivered with a relaxing island touch.",
  },
  {
    kind: "extra",
    id: "motorcycle-rental",
    icon: "🛵",
    title: "Motorcycle Rental",
    image: "images/offers/motorcycle-rental.jpg",
    imageAlt: "Motorcycle ready for island rental",
    description:
      "Explore Coron at your own pace. Well-maintained motorcycles for rent — freedom and adventure on two wheels.",
  },
];

/* All offers, grouped by type in page order. */
export const OFFERS: Offer[] = [...VAN_OFFERS, ...FERRY_OFFERS, ...EXTRA_SERVICES];
