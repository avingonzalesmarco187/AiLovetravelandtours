import { cx } from "@shared/lib/classnames";
import { useParallax } from "@shared/hooks/useParallax";

export interface ParallaxBackgroundProps {
  image: string;
  speed?: number;
  className?: string;
}

/*
  Background photo that scrolls slower than the page. Place it inside a relatively positioned
  section.
*/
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
