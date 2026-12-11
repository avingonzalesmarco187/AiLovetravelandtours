import { SITE_INFO } from "@website/data/content/siteInfo";
import { ContactCard } from "@website/components/contact/ContactCard";
import { PageHero } from "@website/components/layout/PageHero";
import { PageMeta } from "@website/components/layout/PageMeta";
import { Container } from "@shared/components/ui/Container";
import { Reveal } from "@shared/components/ui/Reveal";

export function ContactUsPage() {
  return (
    <>
      <PageMeta
        title="Contact Us"
        description="Contact AiLove Travel and Tours through Facebook, Viber, phone, email, or visit the office in Coron, Palawan."
      />
      <PageHero title="Contact AiLove Travel and Tours">
        Reach out for inquiries, booking assistance, and personalized travel support for your next
        Coron adventure.
      </PageHero>

      <section className="pb-16 md:pb-24 xl:pb-32">
        <Container>
          <div className="grid gap-6 md:grid-cols-2 lg:gap-10">
            <ContactCard
              title="Facebook Page"
              value={SITE_INFO.facebookName}
              href={SITE_INFO.facebookUrl}
              isExternal
            />
            <ContactCard
              title="Viber"
              value={SITE_INFO.phone}
              href={SITE_INFO.viberHref}
              delay={1}
            />
            <ContactCard
              title="Contact Number"
              value={SITE_INFO.phone}
              href={SITE_INFO.phoneHref}
            />
            <ContactCard
              title="Email"
              value={SITE_INFO.email}
              href={`mailto:${SITE_INFO.email}`}
              delay={1}
            />
            <ContactCard
              title="Address"
              value={SITE_INFO.addressFull}
              href={SITE_INFO.mapsUrl}
              isExternal
              className="md:col-span-2"
            />
          </div>

          <Reveal className="mt-8 overflow-hidden rounded-2xl border border-gold/25 bg-ink/60 p-4 sm:p-6">
            <h3 className="mb-4 text-center text-xl font-bold text-gold">Location Map</h3>
            <iframe
              title="Map to AiLove Travel and Tours at GMG Hotel, Coron"
              src={SITE_INFO.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-112 w-full rounded-xl border-0 md:h-160"
            />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
