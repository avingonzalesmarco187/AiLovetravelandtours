import type { FerryOffer } from "@shared/domain/entities/Offer";
import { assetUrl } from "@shared/lib/assetUrl";
import { formatPeso } from "@shared/lib/formatPeso";
import { Reveal } from "@shared/components/ui/Reveal";
import { FeatureList } from "./FeatureList";

export interface FerryTicketCardProps {
  ferry: FerryOffer;
  delay?: number;
}

export function FerryTicketCard({ ferry, delay = 0 }: FerryTicketCardProps) {
  return (
    <Reveal
      as="article"
      effect="zoom"
      delay={delay}
      className="group grid overflow-hidden rounded-3xl border border-gold/18 bg-white/5 shadow-[0_10px_40px_rgb(0_0_0/0.45)] backdrop-blur-lg transition-all duration-500 ease-luxe hover:-translate-y-2 md:grid-cols-[1.1fr_1fr]"
    >
      <div className="min-h-60 overflow-hidden md:min-h-80">
        <img
          src={assetUrl(ferry.image)}
          alt={ferry.imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-800 ease-luxe group-hover:scale-108"
        />
      </div>
      <div className="flex flex-col justify-center p-8 sm:p-10">
        <h3 className="mb-2 text-2xl font-semibold text-white">{ferry.title}</h3>
        {(ferry.from || ferry.to) && (
          <p className="mb-4 tracking-wide text-gray-400">
            {ferry.from} <span className="text-gold-gradient">↔</span> {ferry.to}
          </p>
        )}
        {ferry.price !== undefined && (
          <p className="mb-4 text-3xl font-bold">
            <span className="text-gold-gradient">{formatPeso(ferry.price)}</span>{" "}
            {ferry.priceUnit && (
              <small className="text-sm font-normal tracking-wide text-gray-400">
                {ferry.priceUnit}
              </small>
            )}
          </p>
        )}
        <FeatureList features={ferry.features} />
      </div>
    </Reveal>
  );
}
