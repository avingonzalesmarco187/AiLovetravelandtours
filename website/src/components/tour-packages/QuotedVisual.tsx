import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";
import { useParallax } from "@shared/hooks/useParallax";

export interface QuotedVisualProps {
  image: string;
  imageAlt: string;
  quote: string;
  attribution: string;
  /* CSS background behind the photo, visible while it loads. */
  backdrop: string;
  className?: string;
}

/* Photo with a slight parallax drift and a glass quote card on top. */
export function QuotedVisual({
  image,
  imageAlt,
  quote,
  attribution,
  backdrop,
  className,
}: QuotedVisualProps) {
  const layerRef = useParallax<HTMLDivElement>(0.2);

  return (
    <figure
      className={cx(
        "relative min-h-96 overflow-hidden rounded-2xl border border-gold/30 shadow-[0_20px_60px_rgb(0_0_0/0.5)] md:min-h-104",
        className,
      )}
    >
      <div
        ref={layerRef}
        className="absolute inset-[-12%] will-change-transform"
        style={{ background: backdrop }}
      >
        <img
          src={assetUrl(image)}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </div>
      <figcaption className="absolute inset-x-4 bottom-4 z-10 rounded-2xl border border-gold/35 bg-ink/78 px-6 py-4 backdrop-blur-md sm:inset-x-6 sm:bottom-6">
        <p className="mb-2 font-serif text-base text-cream italic">“{quote}”</p>
        <span className="text-xs tracking-[0.12em] text-gold uppercase">— {attribution}</span>
      </figcaption>
    </figure>
  );
}
