import { WHY_CHOOSE_US } from "@website/data/content/homeHighlights";
import { assetUrl } from "@shared/lib/assetUrl";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { LineIcon } from "@website/components/layout/LineIcon";
import { SectionTitle } from "@website/components/layout/SectionTitle";

export function WhyChooseUs() {
  return (
    <section className="py-16 md:py-24 xl:py-28">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="flex flex-col gap-10">
          <SectionTitle
            eyebrow="Why Choose Us"
            title={
              <>
                Why Choose <em>AiLove</em> Travel and Tours?
              </>
            }
          >
            Travel in comfort, explore with confidence, and enjoy a premium island experience guided
            by local care and professional service.
          </SectionTitle>

          {/* Phones skip the photo to keep the list short. */}
          <Reveal
            delay={1}
            className="relative hidden min-h-80 flex-1 overflow-hidden rounded-2xl border border-gold/20 lg:block"
          >
            <img
              src={assetUrl("images/destinations/kayangan-lake.jpg")}
              alt="Kayangan Lake, Coron"
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-180 from-transparent from-40% to-ink/90"
            />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h3 className="mb-2 text-2xl text-cream">Experience the Wonders of Coron</h3>
              <p className="text-sm text-gray-200">
                From hidden lagoons and world-famous lakes to vibrant reefs and unforgettable
                sunsets.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="grid content-start gap-4 sm:grid-cols-2 lg:gap-6">
          {WHY_CHOOSE_US.map((item, index) => (
            <Reveal
              key={item.title}
              as="article"
              delay={index % 2}
              className="rounded-2xl border border-gold/20 bg-white/3 p-6 transition-[translate,border-color] duration-300 hover:-translate-y-1 hover:border-gold/50"
            >
              <span className="mb-4 grid size-11 place-items-center rounded-xl border border-gold/35 bg-gold/8 text-gold">
                <LineIcon name={item.icon} />
              </span>
              <h3 className="mb-2 font-sans text-base font-semibold text-cream">{item.title}</h3>
              <p className="text-sm text-muted">{item.description}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
