import { ROUTES } from "@website/data/content/navigation";
import { POPULAR_PACKAGE_IDS } from "@website/data/content/homeHighlights";
import { AppLinkButton } from "@shared/components/ui/AppLinkButton";
import { Container } from "@shared/components/ui/Container";
import { LineIcon } from "@website/components/layout/LineIcon";
import { SectionTitle } from "@website/components/layout/SectionTitle";
import { PackageBrowser } from "@website/components/tour-packages/PackageBrowser";

/* Three favourite tours on the home page, two on phones. */
export function PopularPackages() {
  return (
    <section className="py-16 md:py-24 xl:py-28">
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionTitle
            eyebrow="Our Signature Experiences"
            title={
              <>
                Popular <em>Tour Packages</em>
              </>
            }
          />
          <AppLinkButton
            to={ROUTES.tourPackages}
            variant="outline"
            className="max-md:hidden"
            trailing={<LineIcon name="arrowRight" className="size-4" />}
          >
            View All Tour Packages
          </AppLinkButton>
        </div>

        <PackageBrowser
          ids={POPULAR_PACKAGE_IDS}
          phoneLimit={2}
          renderFooter={(total) => (
            <div className="mt-10 flex justify-center">
              <AppLinkButton to={ROUTES.tourPackages} variant="outline">
                See all {total} tour packages
              </AppLinkButton>
            </div>
          )}
        />
      </Container>
    </section>
  );
}
