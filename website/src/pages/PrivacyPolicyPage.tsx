import type { ReactNode } from "react";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { PageHero } from "@website/components/layout/PageHero";
import { PageMeta } from "@website/components/layout/PageMeta";
import { Container } from "@shared/components/ui/Container";

/* Date shown on the page. Update it whenever the policy text changes. */
const LAST_UPDATED = "23 December 2026";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-serif text-2xl text-gold">{title}</h2>
      {children}
    </section>
  );
}

/* Privacy policy for website visitors and guests who book a tour. */
export function PrivacyPolicyPage() {
  return (
    <>
      <PageMeta
        title="Privacy Policy"
        description="How AiLove Travel and Tours collects, uses and protects the personal information of guests and website visitors."
      />
      <PageHero title="Privacy Policy">Last updated {LAST_UPDATED}</PageHero>

      <section className="pb-16 md:pb-24 xl:pb-32">
        <Container>
          <div className="max-w-3xl space-y-10 leading-relaxed text-parchment [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
            <p>
              {SITE_INFO.name} ("we", "us") runs tours and van transfers in Coron, Palawan. This
              policy explains what personal information we collect when you visit our website or
              book with us, why we collect it, and how we protect it. We follow the Philippine Data
              Privacy Act of 2012 (Republic Act No. 10173).
            </p>

            <Section title="Information we collect">
              <p>When you send a booking or inquiry through our website, or book at our office:</p>
              <ul>
                <li>Your name, mobile number, email address and preferred way to be contacted</li>
                <li>The names, ages, gender and nationality of each guest in your group</li>
                <li>Your tour dates, pickup location, emergency contact and special requests</li>
                <li>Food allergies or health notes you choose to tell us, for your safety</li>
                <li>Payment records, such as amounts, dates and receipt or reference numbers</li>
                <li>
                  Copies of IDs or receipts, only when they are needed for your booking or required
                  by local tour regulations
                </li>
              </ul>
              <p>
                When you simply browse the website, we do not ask for personal information. Our
                hosting provider keeps standard server logs, such as IP address and browser type,
                for security.
              </p>
            </Section>

            <Section title="How we use it">
              <ul>
                <li>To confirm, prepare and run your tours and transfers</li>
                <li>To contact you about your booking, pickup times, weather or changes</li>
                <li>To record payments and give you a booking voucher</li>
                <li>To meet tourism, Coast Guard and local government requirements</li>
                <li>To keep you safe on tour, for example by knowing about allergies</li>
              </ul>
              <p>We do not sell your information, and we do not use it for advertising.</p>
            </Section>

            <Section title="Who we share it with">
              <p>We share only what is needed, and only with:</p>
              <ul>
                <li>Boat operators, guides and drivers who run your tour or transfer</li>
                <li>Government offices when the law requires guest lists or permits</li>
                <li>
                  Service providers that store our data securely, such as our database and website
                  hosting
                </li>
              </ul>
            </Section>

            <Section title="Google reviews">
              <p>
                Our website shows public reviews from our Google Business Profile. We read them with
                Google's Business Profile API, using our own business account. We only display
                reviews that are already public on Google, together with the reviewer's public name
                and photo.
              </p>
            </Section>

            <Section title="How long we keep it">
              <p>
                We keep booking and payment records for as long as Philippine tax and business rules
                require. After that, we delete them or make them anonymous.
              </p>
            </Section>

            <Section title="How we protect it">
              <p>
                Only our staff can see booking information, after signing in with their own account.
                Data is sent over secure (HTTPS) connections and kept with providers that protect
                it.
              </p>
            </Section>

            <Section title="Your rights">
              <p>
                You may ask to see, correct or delete the personal information we hold about you, or
                object to how we use it. Contact us using the details below and we will reply as
                soon as we can.
              </p>
            </Section>

            <Section title="Contact us">
              <p>
                {SITE_INFO.name}
                <br />
                {SITE_INFO.addressShort}
                <br />
                Email:{" "}
                <a href={`mailto:${SITE_INFO.email}`} className="text-gold hover:underline">
                  {SITE_INFO.email}
                </a>
                <br />
                Phone / Viber:{" "}
                <a href={SITE_INFO.phoneHref} className="text-gold hover:underline">
                  {SITE_INFO.phoneDisplay}
                </a>
              </p>
            </Section>
          </div>
        </Container>
      </section>
    </>
  );
}
