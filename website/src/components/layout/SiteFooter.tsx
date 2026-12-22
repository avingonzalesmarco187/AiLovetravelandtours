import type { ReactNode } from "react";
import { Link } from "react-router";
import { NAV_ITEMS, ROUTES } from "@website/data/content/navigation";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { cx } from "@shared/lib/classnames";
import { Container } from "@shared/components/ui/Container";
import { BrandLogo } from "./BrandLogo";
import { LineIcon, type LineIconName } from "./LineIcon";

const LINK = "text-gray-200 transition-colors duration-300 hover:text-gold-soft";
const HEADING = "mb-5 font-sans text-xs font-semibold tracking-[0.24em] text-gold uppercase";

function ContactRow({ icon, children }: { icon: LineIconName; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid size-8 flex-none place-items-center rounded-lg border border-gold/30 text-gold">
        <LineIcon name={icon} className="size-4" />
      </span>
      <span className="min-w-0 pt-1">{children}</span>
    </li>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-gold/16 bg-[#090909] bg-linear-180 from-white/2 to-black/28 pt-16 pb-6">
      <Container>
        <div className="mb-10 grid gap-10 md:grid-cols-[1.3fr_0.8fr_1.3fr] lg:gap-16">
          <div>
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm text-gray-300">{SITE_INFO.footerBlurb}</p>
          </div>

          <div>
            <h2 className={HEADING}>Quick Links</h2>
            <ul className="space-y-3 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={HEADING}>Contact</h2>
            <ul className="space-y-3 text-sm">
              <ContactRow icon="facebook">
                <a
                  href={SITE_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  {SITE_INFO.facebookName}
                </a>
              </ContactRow>
              <ContactRow icon="phone">
                <a href={SITE_INFO.phoneHref} className={LINK}>
                  {SITE_INFO.phoneDisplay}
                </a>
              </ContactRow>
              <ContactRow icon="mail">
                <a href={`mailto:${SITE_INFO.email}`} className={cx(LINK, "break-all")}>
                  {SITE_INFO.email}
                </a>
              </ContactRow>
              <ContactRow icon="pin">
                <span className="text-gray-200">{SITE_INFO.addressShort}</span>
              </ContactRow>
            </ul>
          </div>
        </div>

        <p className="border-t border-white/8 pt-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} {SITE_INFO.name}. All Rights Reserved. ·{" "}
          <Link to={ROUTES.privacyPolicy} className={LINK}>
            Privacy Policy
          </Link>
        </p>
      </Container>
    </footer>
  );
}
