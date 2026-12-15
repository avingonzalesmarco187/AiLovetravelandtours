import { SITE_INFO } from "@website/data/content/siteInfo";
import { AppButton } from "@shared/components/ui/AppButton";

export interface BookingSuccessProps {
  /*
    Booking reference from the AiLove System, such as AL2612-00042. Null when it isn't available.
  */
  reference: string | null;
  onBackToPackages: () => void;
}

export function BookingSuccess({ reference, onBackToPackages }: BookingSuccessProps) {
  return (
    <div role="status" className="animate-fade-up px-2 pt-6 pb-2 text-center">
      <div className="mx-auto mb-6 grid size-24 animate-pop-in place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#4cd97b,#1e9e50)] shadow-[0_0_0_10px_rgb(46_180_96/0.15),0_0_46px_rgb(46_180_96/0.45)]">
        <svg viewBox="0 0 52 52" aria-hidden className="size-12">
          <path
            d="M12 27 L22 37 L40 16"
            className="animate-draw fill-none stroke-white [stroke-width:3] [stroke-dasharray:60] [stroke-dashoffset:60] [stroke-linecap:round] [stroke-linejoin:round]"
          />
        </svg>
      </div>

      <h3 className="mb-4 text-2xl text-cream sm:text-3xl">
        Thank You for Choosing
        <br />
        {SITE_INFO.name}!
      </h3>
      <div className="mx-auto max-w-md space-y-2 text-sm text-muted">
        <p>
          We have{" "}
          <span className="text-gold-light">successfully received your booking request</span>.
        </p>
        {reference && (
          <p className="mx-auto my-4 w-fit rounded-xl border border-gold/40 bg-gold/10 px-5 py-3">
            <span className="block text-xs tracking-widest text-muted uppercase">
              Your booking reference
            </span>
            <span className="font-serif text-2xl tracking-wider text-gold-light">{reference}</span>
            <span className="block text-xs text-muted">Please keep it for your records.</span>
          </p>
        )}
        <p>
          Our team will review your reservation and contact you shortly via your preferred
          communication method to confirm your booking details.
        </p>
        <p>Please keep your phone available and monitor your email for updates.</p>
        <p className="font-serif text-base text-gold-light italic">
          We look forward to giving you an unforgettable travel experience in beautiful Coron,
          Palawan! 🌴
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <AppButton variant="outline" onClick={onBackToPackages}>
          Back to Packages
        </AppButton>
        <AppButton onClick={onBackToPackages}>Book Another Tour</AppButton>
      </div>
    </div>
  );
}
