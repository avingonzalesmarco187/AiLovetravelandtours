import { AppButton } from "@shared/components/ui/AppButton";
import { Container } from "@shared/components/ui/Container";
import { SectionTitle } from "@website/components/layout/SectionTitle";
import { PACKAGES_SECTION_ID } from "./JumpToPackagesButton";
import { PackageBrowser } from "./PackageBrowser";

/* Every tour package. Phones show four until the guest asks for the rest. */
export function PackagesSection() {
  return (
    <section id={PACKAGES_SECTION_ID} className="scroll-mt-24 py-16 md:py-24 xl:py-28">
      <Container>
        <SectionTitle
          align="center"
          eyebrow="Our Signature Experiences"
          title={
            <>
              Tour <em>Packages</em>
            </>
          }
          className="mb-12"
        >
          Choose your adventure below. Every rate is per person — no hidden charges, no surprises,
          just pure paradise.
        </SectionTitle>

        <PackageBrowser
          phoneLimit={4}
          renderFooter={(total, phoneHasMore, showAll) =>
            phoneHasMore && (
              <div className="mt-10 flex justify-center md:hidden">
                <AppButton variant="outline" onClick={showAll}>
                  Show all {total} packages
                </AppButton>
              </div>
            )
          }
        />
      </Container>
    </section>
  );
}
