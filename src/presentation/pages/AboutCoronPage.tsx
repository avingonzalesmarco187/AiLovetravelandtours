import { ABOUT_CORON } from "@/data/content/aboutCoron";
import { PageHero } from "@/presentation/components/layout/PageHero";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";

export function AboutCoronPage() {
  return (
    <>
      <PageMeta
        title="About Coron"
        description="Learn about the history, geography, Tagbanua heritage, marine biodiversity, and conservation importance of Coron, Palawan."
      />
      <PageHero title="About Coron, Palawan">
        Coron is one of the Philippines&apos; most admired island destinations, celebrated for its
        dramatic limestone cliffs, clear lakes, vibrant marine ecosystems, and unforgettable island
        scenery.
      </PageHero>

      <section className="pb-16 md:pb-24 xl:pb-32">
        <Container>
          <Reveal
            as="article"
            className="rounded-2xl border border-gold/35 bg-linear-135 from-gold/12 to-turquoise/12 p-6 shadow-[0_10px_30px_rgb(0_0_0/0.35)] sm:p-8"
          >
            {ABOUT_CORON.map((section, index) => (
              <div key={section.heading ?? index}>
                {section.heading && (
                  <h2 className="mt-8 mb-4 text-2xl font-bold text-gold md:text-3xl">
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className="mb-4 text-gray-100">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </Reveal>
        </Container>
      </section>
    </>
  );
}
