import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "@shared/lib/classnames";
import { useInView } from "@shared/hooks/useInView";

type RevealEffect = "up" | "fade" | "zoom" | "left" | "right";

export type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  effect?: RevealEffect;
  /* Delay step from 0 to 4, where each step adds 120 ms. Values above 4 are treated as 4. */
  delay?: number;
  children: ReactNode;
};

const HIDDEN: Record<RevealEffect, string> = {
  up: "translate-y-10 opacity-0",
  fade: "opacity-0",
  zoom: "scale-95 opacity-0",
  left: "-translate-x-12 opacity-0",
  right: "translate-x-12 opacity-0",
};

const DELAY = ["delay-0", "delay-120", "delay-240", "delay-360", "delay-480"] as const;

function _delayClass(step: number): string {
  return DELAY[Math.min(Math.max(Math.trunc(step), 0), DELAY.length - 1)] ?? DELAY[0];
}

/* Fades or slides its content in the first time it scrolls into view. */
export function Reveal({
  as: Component = "div",
  effect = "up",
  delay = 0,
  className,
  children,
  ...props
}: RevealProps) {
  const [ref, isInView] = useInView<HTMLElement>();

  return (
    <Component
      ref={ref}
      className={cx(
        "transition-[opacity,translate,scale] duration-900 ease-luxe will-change-transform motion-reduce:translate-none motion-reduce:scale-100 motion-reduce:opacity-100",
        _delayClass(delay),
        isInView ? "translate-none scale-100 opacity-100" : HIDDEN[effect],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
