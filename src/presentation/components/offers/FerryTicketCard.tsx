import { FERRY_OFFER } from "@/data/content/offers";
import { assetUrl } from "@/lib/assetUrl";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { FeatureList } from "./FeatureList";

export function FerryTicketCard() {
  return (
    <Reveal
      as="article"
      effect="zoom"
      className="group grid overflow-hidden rounded-3xl border border-gold/18 bg-white/5 shadow-[0_10px_40px_rgb(0_0_0/0.45)] backdrop-blur-lg transition-all duration-500 ease-luxe hover:-translate-y-2 md:grid-cols-[1.1fr_1fr]"
    >
      <div className="min-h-60 overflow-hidden md:min-h-80">
        <img
          src={assetUrl(FERRY_OFFER.image)}
          alt={FERRY_OFFER.imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-800 ease-luxe group-hover:scale-108"
        />
      </div>
      <div className="flex flex-col justify-center p-8 sm:p-10">
        <h3 className="mb-2 text-2xl font-semibold text-white">{FERRY_OFFER.title}</h3>
        <p className="mb-4 tracking-wide text-gray-400">
          {FERRY_OFFER.from} <span className="text-gold-gradient">↔</span> {FERRY_OFFER.to}
        </p>
        <FeatureList features={FERRY_OFFER.features} />
      </div>
    </Reveal>
  );
}
