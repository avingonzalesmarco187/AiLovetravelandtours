import { useState } from "react";
import type { TourPhoto } from "@/domain/entities/TourPackage";
import { assetUrl } from "@/lib/assetUrl";
import { cx } from "@/lib/classnames";
import { useAutoSlideshow } from "@/presentation/hooks/useAutoSlideshow";
import { useInView } from "@/presentation/hooks/useInView";

export interface PackageSlideshowProps {
  photos: TourPhoto[];
  fallbackCaption: string;
}

/**
 * Cross-fading photo slideshow with a slow Ken Burns zoom.
 * Only runs while on screen and pauses on hover, so 12 cards don't all animate at once.
 */
export function PackageSlideshow({ photos, fallbackCaption }: PackageSlideshowProps) {
  const [ref, isInView] = useInView<HTMLDivElement>({ threshold: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const activeIndex = useAutoSlideshow(photos.length, !isInView || isHovered);

  if (photos.length === 0) {
    return (
      <div className="absolute inset-0 flex items-end bg-linear-160 from-[#0e3f46] to-ink p-6">
        <span className="font-serif text-xl text-white italic">{fallbackCaption}</span>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="absolute inset-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {photos.map((photo, index) => {
        const isActive = index === activeIndex;
        return (
          <figure
            key={`${photo.src}-${index}`}
            aria-hidden={!isActive}
            className={cx(
              "absolute inset-0 flex items-end p-6 transition-[opacity,scale] ease-linear",
              isActive
                ? "scale-112 opacity-100 duration-[1400ms,8000ms]"
                : "scale-102 opacity-0 duration-[1400ms,0ms]",
            )}
          >
            <img
              src={assetUrl(photo.src)}
              alt={photo.caption}
              // The first photo is visible straight away; the rest can wait.
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
            <figcaption className="relative z-10 font-serif text-xl text-white italic [text-shadow:0_3px_14px_rgb(0_0_0/0.75)]">
              {photo.caption}
            </figcaption>
          </figure>
        );
      })}

      {photos.length > 1 && (
        <div aria-hidden className="absolute right-4 bottom-4 z-20 flex gap-2">
          {photos.map((photo, index) => (
            <i
              key={`${photo.src}-dot-${index}`}
              className={cx(
                "size-2 rounded-full transition-all duration-300",
                index === activeIndex
                  ? "bg-gold shadow-[0_0_8px_var(--color-gold)]"
                  : "bg-white/40",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
