import type { ReactNode } from "react";

export interface BookingFormSectionProps {
  title: string;
  children: ReactNode;
}

/* A titled section of the booking form, such as Guest Information or Contact & Tour Details. */
export function BookingFormSection({ title, children }: BookingFormSectionProps) {
  return (
    <section className="rounded-2xl border border-gold/20 bg-ink/40 p-4 sm:p-6">
      <h3 className="mb-6 font-serif text-xl text-gold">{title}</h3>
      {children}
    </section>
  );
}
