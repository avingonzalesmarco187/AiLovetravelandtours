import { Container } from "@/presentation/components/ui/Container";
import { Eyebrow } from "@/presentation/components/ui/Eyebrow";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { JumpToPackagesButton } from "./JumpToPackagesButton";

export function BookNowBand() {
  return (
    <section className="relative overflow-hidden border-y border-gold/25 bg-[radial-gradient(700px_340px_at_50%_120%,rgb(212_175_55/0.22),transparent_65%),linear-gradient(160deg,#151208,#0b0a08)] py-24 text-center md:py-28 xl:py-32">
      <Container>
        <Reveal effect="zoom">
          <Eyebrow>Limited Daily Slots</Eyebrow>
          <h2 className="mb-4 text-4xl font-semibold text-cream md:text-5xl">
            Your Island Adventure <em className="text-gold">Starts Here</em>
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-muted">
            Paradise doesn&apos;t wait — and neither should you. Pick your package, tell us your
            date, and we&apos;ll take care of absolutely everything else. Book now and wake up to
            the adventure of a lifetime.
          </p>
          <JumpToPackagesButton size="lg">Book Your Tour Now</JumpToPackagesButton>
        </Reveal>
      </Container>
    </section>
  );
}
