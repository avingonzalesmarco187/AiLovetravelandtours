import { BOOKING_FORM_TERMS } from "@website/data/content/bookingTerms";

/* Terms and conditions in a scrollable box, shown above the agreement questions. */
export function BookingFormTerms() {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Terms and conditions"
      className="max-h-72 overflow-y-auto overscroll-contain rounded-xl border border-gold/20 bg-ink/50 px-4 py-4 text-sm leading-6 text-muted focus-visible:outline-2 focus-visible:outline-gold sm:px-6"
    >
      <ol className="space-y-4">
        {BOOKING_FORM_TERMS.map((section, index) => (
          <li key={section.title}>
            <p className="mb-1 text-xs font-semibold tracking-[0.08em] text-gold-light uppercase">
              {index + 1}. {section.title}
            </p>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mb-2 last:mb-0">
                {paragraph}
              </p>
            ))}
          </li>
        ))}
      </ol>
    </div>
  );
}
