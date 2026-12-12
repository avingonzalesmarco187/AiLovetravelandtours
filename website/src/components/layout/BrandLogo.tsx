import { Link } from "react-router";
import { ROUTES } from "@website/data/content/navigation";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { assetUrl } from "@shared/lib/assetUrl";
import { cx } from "@shared/lib/classnames";

type LogoSize = "md" | "lg";

export interface BrandLogoProps {
  size?: LogoSize;
  className?: string;
}

const IMAGE_SIZE: Record<LogoSize, string> = {
  md: "h-12 sm:h-16",
  lg: "h-16 sm:h-20",
};

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  return (
    <Link
      to={ROUTES.home}
      aria-label={`${SITE_INFO.name} — Home`}
      className={cx("group inline-flex items-center gap-2 sm:gap-4", className)}
    >
      <img
        src={assetUrl(SITE_INFO.logo)}
        alt=""
        className={cx(
          "w-auto object-contain transition-transform duration-300 group-hover:scale-105",
          IMAGE_SIZE[size],
        )}
      />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-3xl font-bold text-gold [text-shadow:0_0_10px_rgb(212_175_55/0.3)] sm:text-4xl">
          AiLove
        </span>
        <span className="mt-1 text-[0.65rem] tracking-[0.4em] text-white uppercase sm:text-xs">
          Travel &amp; Tours
        </span>
      </span>
    </Link>
  );
}
