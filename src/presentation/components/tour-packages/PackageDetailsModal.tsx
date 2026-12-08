import type { ReactNode } from "react";
import { STANDARD_INCLUSIONS, type TourPackage } from "@/domain/entities/TourPackage";
import { formatPeso } from "@/lib/formatPeso";
import { AppButton } from "@/presentation/components/ui/AppButton";
import { Modal } from "@/presentation/components/ui/Modal";

export interface PackageDetailsModalProps {
  tour: TourPackage | null;
  isOpen: boolean;
  onClose: () => void;
  onBook: (tour: TourPackage) => void;
}

function _renderBlock(title: string, content: ReactNode) {
  return (
    <div className="mb-6">
      <h4 className="mb-2 font-sans text-sm font-semibold tracking-[0.14em] text-gold uppercase">
        {title}
      </h4>
      {content}
    </div>
  );
}

function _renderStarList(items: readonly string[]) {
  return (
    <ul>
      {items.map((item) => (
        <li
          key={item}
          className="relative border-b border-dashed border-gold/12 py-2 pl-6 text-sm text-text before:absolute before:left-0 before:text-xs before:text-gold before:content-['✦']"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PackageDetailsModal({ tour, isOpen, onClose, onBook }: PackageDetailsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tour?.name}
      subtitle={tour && `${formatPeso(tour.pricePerPax)} php/Pax · Pick-up ${tour.pickupWindow}`}
    >
      {tour && (
        <>
          <p className="mb-6 text-sm text-muted">{tour.description}</p>
          {_renderBlock("Itinerary — This Tour Includes", _renderStarList(tour.stops))}
          {_renderBlock("Standard Inclusions", _renderStarList(STANDARD_INCLUSIONS))}
          {_renderBlock(
            "Pick-up Time",
            <p className="text-sm text-muted">
              🕐 {tour.pickupWindow} — please be ready at your hotel lobby.
            </p>,
          )}
          <AppButton className="mt-2 w-full" onClick={() => onBook(tour)}>
            Book This Tour — {formatPeso(tour.pricePerPax)}/Pax
          </AppButton>
        </>
      )}
    </Modal>
  );
}
