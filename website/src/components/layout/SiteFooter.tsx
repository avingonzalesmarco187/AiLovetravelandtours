import { Link } from "react-router";
import { NAV_ITEMS } from "@website/data/content/navigation";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { cx } from "@shared/lib/classnames";
import { Container } from "@shared/components/ui/Container";
import { BrandLogo } from "./BrandLogo";

const LINK = "text-gray-200 transition-colors duration-300 hover:text-gold-soft";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-gold/16 bg-[#090909] bg-linear-180 from-white/2 to-black/28 pt-16 pb-6">
      <Container>
        <div className="mb-8 grid gap-8 md:grid-cols-[1.2fr_1fr_1fr] lg:gap-16">
          <div>
            <BrandLogo />
            <p className="mt-4 text-gray-200">{SITE_INFO.footerBlurb}</p>
          </div>

          <div>
            <h4 className="mb-4 text-lg text-gold">Quick Links</h4>
            <ul className="space-y-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="mb-4 text-lg text-gold">Contact</h4>
            <p>
              <a
                href={SITE_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK}
              >
                Facebook: {SITE_INFO.facebookName}
              </a>
            </p>
            <p>
              <a href={SITE_INFO.phoneHref} className={LINK}>
                {SITE_INFO.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${SITE_INFO.email}`} className={cx(LINK, "break-all")}>
                {SITE_INFO.email}
              </a>
            </p>
            <p className="text-gray-200">{SITE_INFO.addressShort}</p>
          </div>
        </div>

        <p className="border-t border-white/8 pt-6 text-center text-sm text-gray-300">
          © {new Date().getFullYear()} {SITE_INFO.name}. All Rights Reserved.
        </p>
      </Container>
    </footer>
  );
}
