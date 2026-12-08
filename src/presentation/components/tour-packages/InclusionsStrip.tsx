import { INCLUSION_TAGS } from "@/data/content/tourPackagesPage";
import { Container } from "@/presentation/components/ui/Container";
import { Pill } from "@/presentation/components/ui/Pill";
import { Reveal } from "@/presentation/components/ui/Reveal";

export function InclusionsStrip() {
  return (
    <Reveal
      as="section"
      aria-label="Standard inclusions"
      className="border-y border-gold/35 bg-linear-90 from-[#171307] via-[#241c0a] to-[#171307] py-8"
    >
      <Container>
        <h3 className="mb-6 text-center font-sans text-xs font-semibold tracking-[0.22em] text-gold uppercase sm:text-sm">
          Standard Inclusions — Every Tour, Every Time
        </h3>
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
          {INCLUSION_TAGS.map((tag) => (
            <Pill key={tag} variant="dark">
              {tag}
            </Pill>
          ))}
        </div>
      </Container>
    </Reveal>
  );
}
