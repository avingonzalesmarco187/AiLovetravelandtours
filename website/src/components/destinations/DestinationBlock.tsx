import type { Destination } from "@shared/domain/entities/Destination";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { Pill } from "@shared/components/ui/Pill";
import { Reveal } from "@shared/components/ui/Reveal";

export interface DestinationBlockProps {
  destination: Destination;
  /* Places the photo on the right instead of the left (tablet and larger). */
  isReversed?: boolean;
}

export function DestinationBlock({ destination, isReversed = false }: DestinationBlockProps) {
  return (
    <Reveal
      as="article"
      effect={isReversed ? "right" : "left"}
      className={cx(
        "mb-16 grid items-center gap-8 md:grid-cols-[1.1fr_1fr] lg:mb-24 lg:gap-12 xl:gap-20",
        isReversed && "md:grid-cols-[1fr_1.1fr]",
      )}
    >
      <div
        className={cx(
          "overflow-hidden rounded-2xl border border-gold/20 shadow-[0_10px_30px_rgb(0_0_0/0.35)]",
          isReversed && "md:order-2",
        )}
      >
        <img
          src={assetUrl(destination.image)}
          alt={destination.name}
          loading="lazy"
          decoding="async"
          className="h-64 w-full object-cover transition-transform duration-700 ease-luxe hover:scale-105 sm:h-80 lg:h-104"
        />
      </div>

      <div className={cx(isReversed && "md:order-1")}>
        <h3 className="mb-4 text-3xl font-bold text-gold">{destination.name}</h3>
        <p className="mb-4 text-gray-100">{destination.description}</p>
        <div className="flex flex-wrap gap-2">
          {destination.highlights.map((highlight) => (
            <Pill key={highlight} variant="sea">
              {highlight}
            </Pill>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
