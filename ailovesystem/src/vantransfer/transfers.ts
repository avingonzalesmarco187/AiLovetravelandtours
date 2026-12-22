/*
  Van transfers between Busuanga Airport and Coron town. Each transfer is either an arrival or a
  departure, shared with other guests (joiner) or private. No browser dependencies, so it can be
  unit tested.
*/

export type TransferDirection = "arrival" | "departure";
export type TransferService = "joiner" | "private";
export type TransferStatus = "scheduled" | "cancelled";
/* How a new transfer finds its tour booking: by phone or email, a chosen booking, or not at all. */
export type TransferLink = "auto" | "booking" | "none";

export const AIRPORT = "Busuanga Airport";

export const DIRECTIONS: { value: TransferDirection; label: string; route: string }[] = [
  { value: "arrival", label: "Arrival", route: "Airport to Town" },
  { value: "departure", label: "Departure", route: "Town to Airport" },
];

export const SERVICES: { value: TransferService; label: string }[] = [
  { value: "joiner", label: "Joiner" },
  { value: "private", label: "Private" },
];

export interface TransferGuest {
  name: string;
  age: string;
  gender: string;
  nationality: string;
}

/* A guest row in the form. The key keeps React rows stable while names are typed. */
export interface GuestRow extends TransferGuest {
  key: string;
}

let _rowCount = 0;

export function newGuestRow(guest: Partial<TransferGuest> = {}): GuestRow {
  _rowCount += 1;
  return {
    key: `guest-${_rowCount}`,
    name: guest.name ?? "",
    age: guest.age ?? "",
    gender: guest.gender ?? "",
    nationality: guest.nationality ?? "",
  };
}

export interface VanTransfer {
  id: string;
  bookingId: string | null;
  /* Reference and guest of the linked tour booking, when there is one. */
  bookingReference: string;
  bookingCustomer: string;
  direction: TransferDirection;
  service: TransferService;
  transferDate: string;
  pickupTime: string;
  /* The lead guest, the first one in guests. */
  guestName: string;
  guests: TransferGuest[];
  phone: string;
  email: string;
  pax: number;
  pickupLocation: string;
  dropoffLocation: string;
  notes: string;
  fare: number | null;
  status: TransferStatus;
  cancelReason: string;
  createdByEmail: string;
  createdAt: string;
}

export interface TransferForm {
  id?: string;
  direction: TransferDirection;
  service: TransferService;
  transferDate: string;
  pickupTime: string;
  /* Everyone riding. The first row is the lead guest. */
  guests: GuestRow[];
  phone: string;
  email: string;
  pax: string;
  pickupLocation: string;
  dropoffLocation: string;
  notes: string;
  link: TransferLink;
  bookingId: string;
  /*
    Van fare in pesos, '' for none. On a transfer linked to a booking it is also an additional
    charge on that booking.
  */
  fare: string;
}

export function directionLabel(direction: TransferDirection): string {
  const match = DIRECTIONS.find((item) => item.value === direction);
  return match ? `${match.label} (${match.route})` : direction;
}

export function serviceLabel(service: TransferService): string {
  return service === "private" ? "Private" : "Joiner";
}

/* Default pickup and drop-off for a direction, using the hotel when it is known. */
export function defaultPlaces(
  direction: TransferDirection,
  hotel = "",
): { pickupLocation: string; dropoffLocation: string } {
  return direction === "arrival"
    ? { pickupLocation: AIRPORT, dropoffLocation: hotel }
    : { pickupLocation: hotel, dropoffLocation: AIRPORT };
}

export function emptyTransferForm(
  date: string,
  direction: TransferDirection = "arrival",
): TransferForm {
  return {
    direction,
    service: "joiner",
    transferDate: date,
    pickupTime: "",
    guests: [newGuestRow()],
    phone: "",
    email: "",
    pax: "1",
    ...defaultPlaces(direction),
    notes: "",
    link: "auto",
    bookingId: "",
    fare: "",
  };
}

/* A new transfer for a booking, with the guest's details, hotel and tour dates filled in. */
export function transferFormForBooking(
  booking: {
    id: string;
    customerName: string;
    phone: string;
    email: string;
    pickupLocation: string;
    pax: number;
    guests: { name: string; age: number | null; gender: string; nationality: string }[];
    firstTourDate: string | null;
    lastTourDate: string | null;
  },
  direction: TransferDirection,
  today: string,
): TransferForm {
  const date =
    direction === "arrival"
      ? (booking.firstTourDate ?? today)
      : (booking.lastTourDate ?? booking.firstTourDate ?? today);
  /* The booking's guest list, or the person who booked when no guests were entered. */
  const guests: TransferGuest[] =
    booking.guests.length > 0
      ? booking.guests.map((guest) => ({
          name: guest.name,
          age: guest.age === null ? "" : String(guest.age),
          gender: guest.gender,
          nationality: guest.nationality,
        }))
      : [{ name: booking.customerName, age: "", gender: "", nationality: "" }];
  return {
    ...emptyTransferForm(date, direction),
    ...defaultPlaces(direction, booking.pickupLocation),
    guests: guests.map((guest) => newGuestRow(guest)),
    phone: booking.phone,
    email: booking.email,
    pax: String(Math.max(1, booking.pax, guests.length)),
    link: "booking",
    bookingId: booking.id,
  };
}

export function formFromTransfer(transfer: VanTransfer): TransferForm {
  return {
    id: transfer.id,
    direction: transfer.direction,
    service: transfer.service,
    transferDate: transfer.transferDate,
    pickupTime: transfer.pickupTime,
    guests:
      transfer.guests.length > 0
        ? transfer.guests.map((guest) => newGuestRow(guest))
        : [newGuestRow({ name: transfer.guestName })],
    phone: transfer.phone,
    email: transfer.email,
    pax: String(transfer.pax),
    pickupLocation: transfer.pickupLocation,
    dropoffLocation: transfer.dropoffLocation,
    notes: transfer.notes,
    /* An unlinked transfer is matched again by phone or email when it is edited. */
    link: transfer.bookingId ? "booking" : "auto",
    bookingId: transfer.bookingId ?? "",
    fare: transfer.fare === null ? "" : String(transfer.fare),
  };
}

/* Checks the form before it is sent. The database checks the same rules again. */
export function validateTransfer(form: TransferForm): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.transferDate)) return "Choose the transfer date.";
  if (form.pickupTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.pickupTime)) {
    return "Enter a valid pickup time.";
  }
  if (form.guests.length === 0 || !form.guests[0]?.name.trim()) {
    return "Enter the lead guest's name.";
  }
  if (form.guests.some((guest) => !guest.name.trim())) {
    return "Enter every guest's name, or remove the empty row.";
  }
  if (
    form.guests.some(
      (guest) => guest.age && (!/^\d{1,3}$/.test(guest.age) || Number(guest.age) > 130),
    )
  ) {
    return "Guest ages must be numbers up to 130.";
  }
  const pax = Number(form.pax);
  if (!Number.isInteger(pax) || pax < 1 || pax > 60) {
    return "Passengers must be between 1 and 60.";
  }
  if (form.guests.length > pax) return "There are more guests listed than passengers.";
  if (form.link === "booking" && !form.bookingId) return "Choose the booking to link.";
  if (form.fare.trim()) {
    const fare = Number(form.fare.replace(/[₱,\s]/g, ""));
    if (!Number.isFinite(fare) || fare <= 0 || !/^\d+(\.\d{1,2})?$/.test(String(fare))) {
      return "Enter the van fare in pesos, for example 1200.";
    }
  }
  return null;
}

export function transferPayload(form: TransferForm, clientKey: string): Record<string, unknown> {
  return {
    ...(form.id ? { id: form.id } : { client_key: clientKey }),
    link: form.link,
    booking_id: form.link === "booking" ? form.bookingId : "",
    direction: form.direction,
    service: form.service,
    transfer_date: form.transferDate,
    pickup_time: form.pickupTime,
    guests: form.guests.map((guest) => ({
      name: guest.name.trim(),
      age: guest.age.trim(),
      gender: guest.gender.trim(),
      nationality: guest.nationality.trim(),
    })),
    phone: form.phone.trim(),
    email: form.email.trim(),
    pax: String(Number(form.pax)),
    pickup_location: form.pickupLocation.trim(),
    dropoff_location: form.dropoffLocation.trim(),
    notes: form.notes.trim(),
    fare: form.fare.trim() ? String(Number(form.fare.replace(/[₱,\s]/g, ""))) : "",
  };
}

function _text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/* Reads rows from the van_transfers table, with the linked booking when it was selected. */
export function parseTransfers(rows: unknown): VanTransfer[] {
  if (!Array.isArray(rows)) return [];
  return rows.map((raw: Record<string, unknown>) => {
    const booking = (raw.booking ?? null) as Record<string, unknown> | null;
    return {
      id: _text(raw.id),
      bookingId: _text(raw.booking_id) || null,
      bookingReference: _text(booking?.reference),
      bookingCustomer: _text(booking?.customer_name),
      direction: raw.direction === "departure" ? "departure" : "arrival",
      service: raw.service === "private" ? "private" : "joiner",
      transferDate: _text(raw.transfer_date),
      pickupTime: _text(raw.pickup_time),
      guestName: _text(raw.guest_name),
      guests: (Array.isArray(raw.guests) ? raw.guests : []).map(
        (guest: Record<string, unknown>) => ({
          name: _text(guest.name),
          age: _text(guest.age),
          gender: _text(guest.gender),
          nationality: _text(guest.nationality),
        }),
      ),
      phone: _text(raw.phone),
      email: _text(raw.email),
      pax: Number(raw.pax) || 0,
      pickupLocation: _text(raw.pickup_location),
      dropoffLocation: _text(raw.dropoff_location),
      notes: _text(raw.notes),
      fare:
        raw.fare === null || raw.fare === undefined || raw.fare === "" ? null : Number(raw.fare),
      status: raw.status === "cancelled" ? "cancelled" : "scheduled",
      cancelReason: _text(raw.cancel_reason),
      createdByEmail: _text(raw.created_by_email),
      createdAt: _text(raw.created_at),
    };
  });
}

/* Earliest first. Transfers without a pickup time go after the timed ones on the same day. */
export function sortTransfers(transfers: VanTransfer[]): VanTransfer[] {
  return [...transfers].sort(
    (a, b) =>
      a.transferDate.localeCompare(b.transferDate) ||
      (a.pickupTime || "99").localeCompare(b.pickupTime || "99") ||
      a.guestName.localeCompare(b.guestName),
  );
}

export interface TransferDay {
  date: string;
  transfers: VanTransfer[];
  pax: number;
}

/* Scheduled transfers grouped by date, with the passenger total for each day. */
export function scheduleByDay(transfers: VanTransfer[]): TransferDay[] {
  const days = new Map<string, VanTransfer[]>();
  for (const transfer of sortTransfers(transfers)) {
    if (transfer.status !== "scheduled") continue;
    days.set(transfer.transferDate, [...(days.get(transfer.transferDate) ?? []), transfer]);
  }
  return [...days].map(([date, list]) => ({
    date,
    transfers: list,
    pax: list.reduce((sum, transfer) => sum + transfer.pax, 0),
  }));
}

export interface VanDaySummary {
  transfers: number;
  pax: number;
}

/* Scheduled transfers in one direction on one day, with their passengers. */
export function vanDaySummary(
  transfers: readonly VanTransfer[],
  date: string,
  direction: TransferDirection,
): VanDaySummary {
  const list = transfers.filter(
    (transfer) =>
      transfer.transferDate === date &&
      transfer.direction === direction &&
      transfer.status === "scheduled",
  );
  return { transfers: list.length, pax: list.reduce((sum, transfer) => sum + transfer.pax, 0) };
}
