import type { AnchorHTMLAttributes } from "react";
import { cx } from "@shared/lib/classnames";
import { Reveal } from "@shared/components/ui/Reveal";

export type ContactCardProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  title: string;
  value: string;
  isExternal?: boolean;
  delay?: number;
};

export function ContactCard({
  title,
  value,
  isExternal = false,
  delay = 0,
  className,
  ...props
}: ContactCardProps) {
  return (
    /*
      className is applied to the wrapper so it can be placed in a grid, for example md:col-span-2
    */
    <Reveal delay={delay} className={cx("h-full", className)}>
      <a
        {...props}
        {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
        className="block h-full rounded-2xl border border-gold/20 bg-white/6 p-6 shadow-[0_10px_30px_rgb(0_0_0/0.35)] transition-all duration-200 ease-luxe hover:-translate-y-2 hover:border-gold/50"
      >
        <h3 className="mb-2 text-xl font-bold text-gold">{title}</h3>
        <p className="wrap-break-word text-gray-100">{value}</p>
      </a>
    </Reveal>
  );
}
