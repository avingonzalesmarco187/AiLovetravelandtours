import { Container } from "@/presentation/components/ui/Container";
import { Eyebrow } from "@/presentation/components/ui/Eyebrow";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { JumpToPackagesButton } from "./JumpToPackagesButton";
import { QuotedVisual } from "./QuotedVisual";

export function GuestMemories() {
  return (
    <section className="py-16 md:py-24 xl:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <Reveal effect="left" className="order-2 lg:order-1">
          <QuotedVisual
            image="images/home/happy-guest.jpg"
            imageAlt="Happy AiLove guests on a Coron island tour"
            quote="The best tour we've ever taken. Perfectly organized, incredibly friendly crew, and views we'll never forget."
            attribution="A Happy AiLove Guest"
            backdrop="radial-gradient(500px 380px at 30% 25%,rgba(212,175,55,.45),transparent 60%),radial-gradient(560px 420px at 80% 80%,rgba(40,140,160,.5),transparent 65%),linear-gradient(200deg,#241c0a,#0e1f24)"
          />
        </Reveal>

        <Reveal effect="right" className="order-1 lg:order-2">
          <Eyebrow>Create Unforgettable Memories</Eyebrow>
          <h2 className="mb-4 text-4xl font-semibold text-cream md:text-5xl">
            Moments You&apos;ll Treasure <em className="text-gold">Forever</em>
          </h2>
          <div className="mb-8 space-y-4 text-muted">
            <p>
              Some trips you take. Others take a piece of your heart. Our guests come for the
              postcard views — but they leave talking about the warm smiles of our crew, the freshly
              grilled island lunch, and the feeling of floating in water so clear it doesn&apos;t
              seem real.
            </p>
            <p>
              Whether it&apos;s a honeymoon, a family reunion, a barkada getaway or a solo
              adventure, we shape each tour around you. Tell us what matters — a birthday surprise,
              a drone-shot moment, extra time at your favorite lagoon — and we&apos;ll make it
              happen.
            </p>
            <p>
              <b className="text-gold-light">Slots fill up fast, especially in peak season.</b>{" "}
              Reserve your preferred date today and let us start planning your perfect island day —
              booking takes less than two minutes.
            </p>
          </div>
          <JumpToPackagesButton>Reserve My Tour</JumpToPackagesButton>
        </Reveal>
      </Container>
    </section>
  );
}
