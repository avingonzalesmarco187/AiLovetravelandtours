import { useLocation } from "react-router";
import { ROUTES } from "@website/data/content/navigation";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { cx } from "@shared/lib/classnames";
import { AppLinkButton } from "@shared/components/ui/AppLinkButton";
import { BUTTON_BASE, BUTTON_SIZE, BUTTON_VARIANT } from "@shared/components/ui/buttonStyles";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { LineIcon } from "@website/components/layout/LineIcon";
import { JumpToPackagesButton } from "./JumpToPackagesButton";

/* Closing call to action on the Home and Tour Packages pages. */
export function BookNowBand() {
  const { pathname } = useLocation();
  const isOnPackagesPage = pathname === ROUTES.tourPackages;

  return (
    <section data-keep-colors className="pb-16 md:pb-24 xl:pb-28">
      <Container>
        <Reveal
          effect="zoom"
          className="rounded-3xl border border-gold/30 bg-[radial-gradient(700px_340px_at_50%_120%,rgb(212_175_55/0.18),transparent_65%),linear-gradient(160deg,#151208,#0b0a08)] px-6 py-14 text-center shadow-[0_20px_60px_rgb(0_0_0/0.45)] sm:px-12 md:py-20"
        >
          <span className="mb-6 inline-block rounded-full border border-gold/35 bg-gold/6 px-5 py-2 text-xs font-semibold tracking-[0.28em] text-gold uppercase">
            Limited Daily Slots
          </span>
          <h2 className="mb-4 text-4xl font-semibold text-cream md:text-5xl">
            Your Island Adventure <em className="text-gold">Starts Here</em>
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-muted">
            Paradise doesn&apos;t wait — pick your package, tell us your date, and we&apos;ll take
            care of everything else.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            {isOnPackagesPage ? (
              <JumpToPackagesButton size="lg">Book Your Tour Now</JumpToPackagesButton>
            ) : (
              <AppLinkButton to={ROUTES.tourPackages} size="lg">
                Book Your Tour Now
              </AppLinkButton>
            )}
            <a
              href={SITE_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(
                BUTTON_BASE,
                BUTTON_VARIANT.outline,
                BUTTON_SIZE.lg,
                "whitespace-nowrap",
              )}
            >
              <LineIcon name="chat" />
              Message us on Facebook
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
