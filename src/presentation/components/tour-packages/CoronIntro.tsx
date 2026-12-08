import { CORON_CHECKLIST } from "@/data/content/tourPackagesPage";
import { Container } from "@/presentation/components/ui/Container";
import { Eyebrow } from "@/presentation/components/ui/Eyebrow";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { JumpToPackagesButton } from "./JumpToPackagesButton";
import { QuotedVisual } from "./QuotedVisual";

export function CoronIntro() {
  return (
    <section className="py-16 md:py-24 xl:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <Reveal effect="left">
          <Eyebrow>Discover the Beauty of Coron, Palawan</Eyebrow>
          <h2 className="mb-4 text-4xl font-semibold text-cream md:text-5xl">
            Where Every Island Feels Like a <em className="text-gold">Dream</em>
          </h2>
          <p className="max-w-2xl text-muted">
            Coron is consistently ranked among the most beautiful island destinations in the world —
            and for good reason. Towering limestone cliffs guard emerald lagoons, WWII shipwrecks
            rest beneath glass-clear water, and beaches stay soft, white and wonderfully uncrowded.
          </p>
          <ul className="mt-6 mb-8">
            {CORON_CHECKLIST.map((item) => (
              <li
                key={item}
                className="relative border-b border-gold/10 py-2 pl-10 text-text before:absolute before:top-2 before:left-0 before:grid before:size-6 before:place-items-center before:rounded-full before:bg-linear-135 before:from-gold-light before:to-gold before:text-xs before:font-bold before:text-ink before:content-['✓']"
              >
                {item}
              </li>
            ))}
          </ul>
          <JumpToPackagesButton>See All Packages</JumpToPackagesButton>
        </Reveal>

        <Reveal effect="right">
          <QuotedVisual
            image="images/home/coron-island-drone-view.png"
            imageAlt="Drone view of Coron Island"
            quote="Every trip is carefully planned down to the smallest detail — so your only job is to make memories."
            attribution="The AiLove Travel & Tours Promise"
            backdrop="radial-gradient(600px 400px at 70% 20%,rgba(64,180,190,.55),transparent 60%),radial-gradient(500px 420px at 20% 85%,rgba(212,175,55,.4),transparent 60%),linear-gradient(160deg,#0e2b2e,#123a3e 45%,#1c2410)"
          />
        </Reveal>
      </Container>
    </section>
  );
}
