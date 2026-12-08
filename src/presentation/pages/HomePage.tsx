import { HomeHero } from "@/presentation/components/home/HomeHero";
import { VideoShowcase } from "@/presentation/components/home/VideoShowcase";
import { WhyChooseUs } from "@/presentation/components/home/WhyChooseUs";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";

export function HomePage() {
  return (
    <>
      <PageMeta description="AiLove Travel and Tours offers premium Coron, Palawan travel experiences with breathtaking island destinations, luxury branding, and unforgettable adventures." />
      <HomeHero />

      <section className="py-16 md:py-24 xl:py-32">
        <Container>
          <Reveal className="rounded-2xl border border-gold/35 bg-linear-135 from-gold/12 to-turquoise/12 p-6 text-center shadow-[0_10px_30px_rgb(0_0_0/0.35)] sm:p-8">
            <h2 className="mb-4 text-3xl font-bold tracking-wide text-gold uppercase md:text-5xl">
              Your Dream Island Escape Starts Here
            </h2>
            <p className="mx-auto max-w-3xl text-lg text-sand">
              Leave the ordinary behind and immerse yourself in the breathtaking beauty of Coron,
              Palawan. Swim in crystal-clear lakes, explore hidden lagoons, discover vibrant coral
              reefs, and create unforgettable memories with AiLove Travel and Tours.
            </p>
          </Reveal>
        </Container>
      </section>

      <WhyChooseUs />
      <VideoShowcase />
    </>
  );
}
