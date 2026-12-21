import { useState, type ReactNode } from "react";
import { SITE_INFO } from "@website/data/content/siteInfo";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import { cx } from "@shared/lib/classnames";
import { EmptyState } from "@shared/components/states/EmptyState";
import { ErrorState } from "@shared/components/states/ErrorState";
import { LoadingState } from "@shared/components/states/LoadingState";
import { useTourPackages } from "@website/hooks/useTourPackages";
import { BookingModal } from "@website/components/booking/BookingModal";
import { PACKAGES_SECTION_ID } from "./JumpToPackagesButton";
import { PackageCard } from "./PackageCard";
import { PackageDetailsModal } from "./PackageDetailsModal";

type OpenDialog = "details" | "booking" | null;

export interface PackageBrowserProps {
  /* Show only these tours, in this order. Leave out to show every tour. */
  ids?: readonly string[];
  /* How many cards phones show before the rest are revealed. */
  phoneLimit: number;
  /* Shown under the grid. Receives the total number of tours. */
  renderFooter: (total: number, phoneHasMore: boolean, showAll: () => void) => ReactNode;
}

/* A grid of package cards with the details and booking dialogs they open. */
export function PackageBrowser({ ids, phoneLimit, renderFooter }: PackageBrowserProps) {
  const { state, retry } = useTourPackages();
  /* Keeps the selected tour after closing, so the dialog can animate out with its content intact. */
  const [selectedTour, setSelectedTour] = useState<TourPackage | null>(null);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  /* Incremented on every Book Now. A new key remounts the booking form with empty fields. */
  const [bookingSession, setBookingSession] = useState(0);
  const [isPhoneExpanded, setIsPhoneExpanded] = useState(false);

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

  const renderContent = () => {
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
      case "success": {
        const tours = ids
          ? ids.flatMap((id) => state.data.filter((tour) => tour.id === id))
          : state.data;
        if (tours.length === 0) {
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
        const phoneHasMore = !isPhoneExpanded && tours.length > phoneLimit;
        return (
          <>
            <div className="grid gap-8 text-left md:grid-cols-2 lg:gap-10 xl:grid-cols-3">
              {tours.map((tour, index) => (
                <div
                  key={tour.id}
                  className={cx("grid", phoneHasMore && index >= phoneLimit && "max-md:hidden")}
                >
                  <PackageCard
                    tour={tour}
                    delay={index % 3}
                    onViewDetails={openDetails}
                    onBook={openBooking}
                  />
                </div>
              ))}
            </div>
            {renderFooter(state.data.length, phoneHasMore, () => setIsPhoneExpanded(true))}
          </>
        );
      }
    }
  };

  return (
    <>
      {renderContent()}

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
    </>
  );
}
