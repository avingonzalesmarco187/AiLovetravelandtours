import { WHY_CHOOSE_US } from "@/data/content/homeHighlights";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";
import { SectionHeading } from "@/presentation/components/ui/SectionHeading";

export function WhyChooseUs() {
  return (
    <section className="py-16 md:py-24 xl:py-32">
      <Container>
        <SectionHeading
          tone="gold"
          title="Why Choose AiLove Travel and Tours?"
          subtitle="Travel in comfort, explore with confidence, and enjoy a premium island experience guided by local care and professional service."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 2xl:gap-10">
          {WHY_CHOOSE_US.map((item, index) => (
            <Reveal
              key={item.title}
              as="article"
              delay={index % 3}
              className="rounded-2xl border border-gold/20 bg-white/5 p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgb(0_0_0/0.25)]"
            >
              <h4 className="mb-2 text-lg font-bold text-gold">{item.title}</h4>
              <p className="text-gray-100">{item.description}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
