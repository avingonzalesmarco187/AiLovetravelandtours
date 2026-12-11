import type { VanOffer } from "@shared/domain/entities/Offer";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { formatPeso } from "@shared/lib/formatPeso";
import { Reveal } from "@shared/components/ui/Reveal";
import { FeatureList } from "./FeatureList";

export interface VanOfferCardProps {
  offer: VanOffer;
  delay?: number;
}

export function VanOfferCard({ offer, delay = 0 }: VanOfferCardProps) {
  const isPremium = Boolean(offer.badge);

  return (
    <Reveal
      as="article"
      delay={delay}
      className={cx(
        "group relative overflow-hidden rounded-3xl border bg-linear-160 from-onyx-card to-onyx-deep shadow-[0_10px_40px_rgb(0_0_0/0.45)] transition-all duration-300 ease-luxe hover:-translate-y-2 hover:border-gold/45 hover:shadow-[0_24px_60px_rgb(0_0_0/0.6),0_12px_40px_rgb(212_175_55/0.18)]",
        isPremium ? "border-gold/40" : "border-gold/14",
      )}
    >
      {offer.badge && (
        <span className="absolute top-4 right-4 z-10 rounded-full bg-linear-120 from-gold-dark via-gold to-gold-light px-4 py-2 text-xs font-bold tracking-[0.14em] text-[#1a1405] uppercase shadow-[0_12px_40px_rgb(212_175_55/0.18)]">
          {offer.badge}
        </span>
      )}
      <div className="h-60 overflow-hidden">
        <img
          src={assetUrl(offer.image)}
          alt={offer.imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-800 ease-luxe group-hover:scale-108"
        />
      </div>

      <div className="p-6 sm:p-8">
        <h3 className="mb-2 text-2xl font-semibold text-white">{offer.title}</h3>
        <p className="mb-4 text-3xl font-bold">
          <span className="text-gold-gradient">{formatPeso(offer.price)}</span>{" "}
          <small className="text-sm font-normal tracking-wide text-gray-400">
            {offer.priceUnit}
          </small>
        </p>
        <ul className="mb-6">
          {offer.routes.map((route) => (
            <li
              key={route.label}
              className="border-b border-dashed border-gold/15 py-2 text-sm text-white"
            >
              {route.icon && (
                <span aria-hidden className="mr-2">
                  {route.icon}
                </span>
              )}
              {route.label}
            </li>
          ))}
        </ul>
        <FeatureList features={offer.features} />
      </div>
    </Reveal>
  );
}
