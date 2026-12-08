import { cx } from "@/lib/classnames";
import { useParallax } from "@/presentation/hooks/useParallax";

export interface ParallaxBackgroundProps {
  image: string;
  speed?: number;
  className?: string;
}

/** Full-bleed background photo that drifts slower than the page. Place inside a `relative` section. */
export function ParallaxBackground({ image, speed = 0.2, className }: ParallaxBackgroundProps) {
  const ref = useParallax<HTMLDivElement>(speed);

  return (
    <div
      ref={ref}
      aria-hidden
      className={cx(
        "absolute inset-x-0 inset-y-[-15%] bg-cover bg-center will-change-transform",
        className,
      )}
      style={{ backgroundImage: `url("${image}")` }}
    />
  );
}
