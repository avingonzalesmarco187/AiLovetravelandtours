import { BOOKING_TERMS } from "@/data/content/tourPackagesPage";
import { STANDARD_INCLUSIONS } from "@/domain/entities/TourPackage";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { SectionHeading } from "@/presentation/components/ui/SectionHeading";

export function BookingTerms() {
  return (
    <section id="terms" className="py-16 md:py-24 xl:py-32">
      <Container>
        <SectionHeading
          eyebrow="Good to Know"
          title={
            <>
              Booking Notes, Terms &amp; <em>Conditions</em>
            </>
          }
          withDivider
        />
        <Reveal className="rounded-2xl border border-gold/22 bg-ink-2 p-6 shadow-[0_20px_60px_rgb(0_0_0/0.5)] sm:p-10">
          <p className="text-sm text-muted">
            <b className="text-gold">Standard inclusions on all tours:</b>{" "}
            {STANDARD_INCLUSIONS.join(", ")}.
          </p>
          <ol className="mt-4 ml-6 list-decimal space-y-2">
            {BOOKING_TERMS.map((term) => (
              <li key={term.title} className="text-sm text-muted">
                <b className="text-text">{term.title}</b> {term.text}
              </li>
            ))}
          </ol>
        </Reveal>
      </Container>
    </section>
  );
}
