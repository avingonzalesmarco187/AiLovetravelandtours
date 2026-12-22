import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { formatPeso } from "@shared/lib/formatPeso";
import { AppButton } from "@shared/components/ui/AppButton";
import { Pill } from "@shared/components/ui/Pill";
import { Reveal } from "@shared/components/ui/Reveal";
import { PackageSlideshow } from "./PackageSlideshow";

const VISIBLE_STOPS = 4;

export interface PackageCardProps {
  tour: TourPackage;
  delay?: number;
  onViewDetails: (tour: TourPackage) => void;
  onBook: (tour: TourPackage) => void;
}

export function PackageCard({ tour, delay = 0, onViewDetails, onBook }: PackageCardProps) {
  const hiddenStops = tour.stops.length - VISIBLE_STOPS;

  return (
    <Reveal
      as="article"
      delay={delay}
      className="relative flex flex-col overflow-hidden rounded-2xl border border-gold/22 bg-linear-165 from-ink-3 to-ink-2 to-70% text-left shadow-[0_16px_40px_rgb(0_0_0/0.45)] transition-[translate,box-shadow,border-color] duration-500 ease-luxe hover:-translate-y-2 hover:border-gold/65 hover:shadow-[0_24px_60px_rgb(0_0_0/0.6),0_0_0_1px_rgb(212_175_55/0.2),0_0_48px_rgb(212_175_55/0.12)]"
    >
      <div className="relative h-56 overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:bg-linear-180 after:from-transparent after:from-45% after:to-ink/85">
        {tour.badge && (
          <span
            data-keep-colors
            className="absolute top-4 left-4 z-20 animate-pulse-soft rounded-full bg-linear-135 from-[#b3121b] to-[#7d0c12] px-4 py-2 text-xs font-bold tracking-[0.14em] text-white uppercase shadow-[0_6px_18px_rgb(0_0_0/0.4)]"
          >
            🔥 {tour.badge}
          </span>
        )}
        <span className="absolute top-4 right-4 z-20 rounded-full border border-gold/40 bg-ink/85 px-4 py-1 text-[0.7rem] font-semibold tracking-wide text-gold-light">
          🕐 {tour.pickupWindow}
        </span>
        <PackageSlideshow photos={tour.photos} fallbackCaption={tour.name} />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex items-start justify-between gap-4">
          <h3 className="text-xl text-cream">{tour.name}</h3>
          <p className="flex-none text-right">
            <b className="block font-serif text-2xl leading-none text-gold">
              {formatPeso(tour.pricePerPax)}
            </b>
            <span className="text-[0.7rem] tracking-[0.08em] text-muted uppercase">php / Pax</span>
          </p>
        </div>

        <p className="mt-2 mb-4 text-sm text-muted">{tour.description}</p>

        <div className="mb-4 flex flex-wrap gap-2">
          <Pill size="sm">⏱ {tour.duration}</Pill>
          <Pill size="sm">🚐 Hotel Pick-up: {tour.pickupWindow}</Pill>
        </div>

        <ul className="mb-6">
          {tour.stops.slice(0, VISIBLE_STOPS).map((stop) => (
            <li
              key={stop}
              className="relative border-b border-dashed border-gold/12 py-1 pl-6 text-sm text-text before:absolute before:left-0 before:text-xs before:text-gold before:content-['✦'] last:border-b-0"
            >
              {stop}
            </li>
          ))}
          {hiddenStops > 0 && (
            <li className="py-1 pl-6 text-sm text-gold-light">
              + {hiddenStops} more destination{hiddenStops > 1 ? "s" : ""}…
            </li>
          )}
        </ul>

        <div className="mt-auto flex gap-4">
          <AppButton
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onViewDetails(tour)}
          >
            View Details
          </AppButton>
          <AppButton size="sm" className="flex-1" onClick={() => onBook(tour)}>
            Book Now
          </AppButton>
        </div>
      </div>
    </Reveal>
  );
}
