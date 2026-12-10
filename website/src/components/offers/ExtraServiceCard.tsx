import type { ExtraService } from "@shared/domain/entities/Offer";
import { assetUrl } from "@shared/lib/assetUrl";
import { formatPeso } from "@shared/lib/formatPeso";
import { Reveal } from "@shared/components/ui/Reveal";

export interface ExtraServiceCardProps {
  service: ExtraService;
  delay?: number;
}

export function ExtraServiceCard({ service, delay = 0 }: ExtraServiceCardProps) {
  return (
    <Reveal
      as="article"
      delay={delay}
      className="group overflow-hidden rounded-3xl border border-gold/14 bg-linear-160 from-onyx-card to-onyx-deep shadow-[0_10px_40px_rgb(0_0_0/0.45)] transition-all duration-500 ease-luxe hover:-translate-y-2 hover:border-gold/45 hover:shadow-[0_24px_60px_rgb(0_0_0/0.6),0_12px_40px_rgb(212_175_55/0.18)]"
    >
      <div className="h-48 overflow-hidden">
        <img
          src={assetUrl(service.image)}
          alt={service.imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-800 ease-luxe group-hover:scale-108"
        />
      </div>
      <div className="relative px-6 pt-8 pb-8">
        {service.icon && (
          <span
            aria-hidden
            className="absolute -top-8 left-6 grid size-14 place-items-center rounded-2xl border border-gold/40 bg-onyx-card/85 text-2xl shadow-[0_12px_40px_rgb(212_175_55/0.18)] backdrop-blur-md transition-transform duration-400 ease-luxe group-hover:-translate-y-2 group-hover:-rotate-6"
          >
            {service.icon}
          </span>
        )}
        <h3 className="mt-4 mb-2 text-xl font-semibold text-white">{service.title}</h3>
        <p className="text-sm font-light text-gray-400">{service.description}</p>
        {service.price !== undefined && (
          <p className="mt-4 text-lg font-semibold">
            <span className="text-gold-gradient">{formatPeso(service.price)}</span>{" "}
            {service.priceUnit && (
              <small className="text-xs font-normal tracking-wide text-gray-400">
                {service.priceUnit}
              </small>
            )}
          </p>
        )}
      </div>
    </Reveal>
  );
}
