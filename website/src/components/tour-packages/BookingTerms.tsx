import { BOOKING_TERMS } from "@website/data/content/tourPackagesPage";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";
import { SectionTitle } from "@website/components/layout/SectionTitle";

export function BookingTerms() {
  return (
    <section id="terms" className="py-16 md:py-24 xl:py-28">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.6fr] lg:gap-16">
        <SectionTitle
          eyebrow="Good to Know"
          title={
            <>
              Booking Notes, Terms &amp; <em>Conditions</em>
            </>
          }
        />

        <ol className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {BOOKING_TERMS.map((term, index) => (
            <Reveal
              key={term.title}
              as="li"
              delay={index % 2}
              className="flex gap-4 border-t border-gold/15 pt-6"
            >
              <span className="font-serif text-2xl leading-none text-gold">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="mb-2 font-sans text-base font-semibold text-cream">{term.title}</h3>
                <p className="text-sm text-muted">{term.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}
