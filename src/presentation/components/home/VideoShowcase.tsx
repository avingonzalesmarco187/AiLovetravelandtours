import { VIDEO_SHOWCASE } from "@/data/content/homeHighlights";
import { assetUrl } from "@/lib/assetUrl";
import { Container } from "@/presentation/components/ui/Container";
import { Reveal } from "@/presentation/components/ui/Reveal";

export function VideoShowcase() {
  return (
    <section className="py-16 md:py-24 xl:py-32">
      <Container className="grid gap-6 md:grid-cols-2 lg:gap-10">
        {VIDEO_SHOWCASE.map((item, index) => (
          <Reveal
            key={item.video}
            as="article"
            delay={index}
            className="overflow-hidden rounded-2xl border border-gold/25 bg-linear-180 from-white/8 to-white/4 shadow-[0_10px_30px_rgb(0_0_0/0.35)] transition-[translate,border-color] duration-300 hover:-translate-y-2 hover:border-gold/55"
          >
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={item.title}
              className="aspect-video w-full object-cover"
            >
              <source src={assetUrl(item.video)} type="video/mp4" />
            </video>
            <div className="p-6">
              <h3 className="mb-2 text-xl font-bold text-gold">{item.title}</h3>
              <p className="text-gray-100">{item.description}</p>
            </div>
          </Reveal>
        ))}
      </Container>
    </section>
  );
}
