import { useState } from "react";
import { SITE_INFO } from "@/data/content/siteInfo";
import type { TourPackage } from "@/domain/entities/TourPackage";
import { EmptyState } from "@/presentation/components/states/EmptyState";
import { ErrorState } from "@/presentation/components/states/ErrorState";
import { LoadingState } from "@/presentation/components/states/LoadingState";
import { Container } from "@/presentation/components/ui/Container";
import { SectionHeading } from "@/presentation/components/ui/SectionHeading";
import { useTourPackages } from "@/presentation/hooks/useTourPackages";
import { BookingModal } from "@/presentation/components/booking/BookingModal";
import { PACKAGES_SECTION_ID } from "./JumpToPackagesButton";
import { PackageCard } from "./PackageCard";
import { PackageDetailsModal } from "./PackageDetailsModal";

type OpenDialog = "details" | "booking" | null;

/** Package cards plus the details and booking dialogs they open. */
export function PackagesSection() {
  const { state, retry } = useTourPackages();
  // The selected tour stays set after closing so the dialog can animate out with its content.
  const [selectedTour, setSelectedTour] = useState<TourPackage | null>(null);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  // Bumped on every "Book Now": the new key remounts the booking modal with an empty form.
  const [bookingSession, setBookingSession] = useState(0);

  const openDetails = (tour: TourPackage) => {
    setSelectedTour(tour);
    setOpenDialog("details");
  };

  const openBooking = (tour: TourPackage) => {
    setSelectedTour(tour);
    setBookingSession((session) => session + 1);
    setOpenDialog("booking");
  };

  const closeDialog = () => setOpenDialog(null);

  const backToPackages = () => {
    closeDialog();
    document.getElementById(PACKAGES_SECTION_ID)?.scrollIntoView({ behavior: "smooth" });
  };

  const _renderContent = () => {
    switch (state.status) {
      case "idle":
      case "loading":
        return <LoadingState label="Loading tour packages…" />;
      case "error":
        return (
          <ErrorState
            title="We couldn't load our tour packages"
            message={state.error.message}
            onRetry={retry}
          />
        );
      case "success":
        if (state.data.length === 0) {
          return (
            <EmptyState
              title="New tours coming soon"
              message="We're preparing our next set of island adventures. Message us and we'll plan a custom trip for you."
              action={
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  className="text-gold underline underline-offset-4"
                >
                  {SITE_INFO.email}
                </a>
              }
            />
          );
        }
        return (
          <div className="grid gap-8 text-left md:grid-cols-2 lg:gap-10 xl:grid-cols-3 2xl:gap-12 3xl:grid-cols-4">
            {state.data.map((tour, index) => (
              <PackageCard
                key={tour.id}
                tour={tour}
                delay={index % 3}
                onViewDetails={openDetails}
                onBook={openBooking}
              />
            ))}
          </div>
        );
    }
  };

  return (
    <section id={PACKAGES_SECTION_ID} className="scroll-mt-24 pt-10 pb-16 md:pb-24 xl:pb-32">
      <Container>
        <SectionHeading
          eyebrow="Our Signature Experiences"
          title={
            <>
              Tour <em>Packages</em>
            </>
          }
          withDivider
          subtitle="Affordable packages with premium service. Choose your adventure below — every rate is per person and already includes hotel pick-up & drop-off, entrance fees, a licensed tour guide, licensed tourist boat, life vest, lunch (where applicable), light snacks and a first aid kit. No hidden charges, no surprises — just pure paradise."
        />
        {_renderContent()}
      </Container>

      <PackageDetailsModal
        tour={selectedTour}
        isOpen={openDialog === "details"}
        onClose={closeDialog}
        onBook={openBooking}
      />
      {selectedTour && bookingSession > 0 && (
        <BookingModal
          key={bookingSession}
          tour={selectedTour}
          catalogue={state.status === "success" ? state.data : [selectedTour]}
          isOpen={openDialog === "booking"}
          onClose={closeDialog}
          onBackToPackages={backToPackages}
        />
      )}
    </section>
  );
}
