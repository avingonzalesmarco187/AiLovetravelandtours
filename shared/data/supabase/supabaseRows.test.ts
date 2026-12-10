import { describe, expect, it } from "vitest";
import type { Destination } from "@shared/domain/entities/Destination";
import type { TourPackage } from "@shared/domain/entities/TourPackage";
import {
  parseDestinationRow,
  parsePrivateTourRateRow,
  parseReviewScreenshotRow,
  parseRows,
  parseTourPackageRow,
  storagePathFromUrl,
  toDestinationRow,
  toPrivateTourRateRow,
  toReviewScreenshotRow,
  toTourPackageRow,
} from "./supabaseRows";

const PACKAGE: TourPackage = {
  id: "coron-a",
  name: "Coron Island Tour A",
  pricePerPax: 1200,
  pickupWindow: "8:00 AM",
  duration: "Full day",
  badge: "Popular",
  description: "Lakes and beaches",
  stops: ["Kayangan Lake", "CYC Beach"],
  photos: [{ src: "images/packages/a.jpg", caption: "Kayangan" }],
};

const RATES = {
  "1 pax": 3700,
  "2-3 pax": 2500,
  "4-5 pax": 1900,
  "6-8 pax": 1800,
  "9-10 pax": 1600,
};

describe("tour package rows", () => {
  it("round-trips a package", () => {
    expect(parseTourPackageRow(toTourPackageRow(PACKAGE, 3))).toEqual(PACKAGE);
    expect(toTourPackageRow(PACKAGE, 3).sort_order).toBe(3);
  });

  it("stores an empty badge as null and reads it back as no badge", () => {
    const row = toTourPackageRow({ ...PACKAGE, badge: "  " }, 0);
    expect(row.badge).toBeNull();
    expect(parseTourPackageRow(row)).not.toHaveProperty("badge");
  });

  it("skips broken rows and broken photos", () => {
    const rows = [
      { id: "x", name: "No price" },
      { ...toTourPackageRow(PACKAGE, 0), photos: [{ caption: "no src" }, { src: "b.jpg" }] },
    ];
    expect(parseRows(rows, parseTourPackageRow)).toEqual([
      { ...PACKAGE, photos: [{ src: "b.jpg", caption: "" }] },
    ]);
    expect(parseRows(null, parseTourPackageRow)).toEqual([]);
  });
});

describe("private tour rate rows", () => {
  it("round-trips a rate", () => {
    const rate = { id: "r1", tour: "Town Tour", ratesPerPax: RATES, isBestValue: true };
    expect(parsePrivateTourRateRow(toPrivateTourRateRow(rate, 0))).toEqual(rate);
  });

  it("skips a rate with a missing group price", () => {
    const partial: Record<string, number> = { ...RATES };
    delete partial["4-5 pax"];
    expect(parsePrivateTourRateRow({ id: "r1", tour: "T", rates_per_pax: partial })).toBeNull();
  });
});

describe("review screenshot rows", () => {
  const url = (path: string) => `https://cdn/${path}`;

  it("reads a row and builds the image URL", () => {
    expect(
      parseReviewScreenshotRow(
        {
          id: "s1",
          author_name: "Marc",
          rating: 7,
          reviewed_on: "2026-12-01",
          image_path: "review-screenshots/m.webp",
          alt_text: null,
        },
        url,
      ),
    ).toEqual({
      id: "s1",
      authorName: "Marc",
      rating: 5,
      reviewedOn: "2026-12-01",
      imageUrl: "https://cdn/review-screenshots/m.webp",
      imagePath: "review-screenshots/m.webp",
      altText: "",
    });
  });

  it("writes trimmed details and an empty date as null", () => {
    expect(toReviewScreenshotRow({ authorName: " Marc ", rating: 4, altText: " Great " })).toEqual({
      author_name: "Marc",
      rating: 4,
      reviewed_on: null,
      alt_text: "Great",
    });
  });
});

describe("storagePathFromUrl", () => {
  it("finds uploaded images and ignores the website's own photos", () => {
    expect(
      storagePathFromUrl(
        "https://x.supabase.co/storage/v1/object/public/site-images/tour-photos/a%20b.webp",
      ),
    ).toBe("tour-photos/a b.webp");
    expect(storagePathFromUrl("review-screenshots/m.webp")).toBe("review-screenshots/m.webp");
    expect(storagePathFromUrl("images/packages/a.jpg")).toBeUndefined();
    expect(storagePathFromUrl("https://example.com/a.jpg")).toBeUndefined();
  });
});

describe("destination rows", () => {
  const DESTINATION: Destination = {
    id: "twin-lagoon",
    name: "Twin Lagoon",
    description: "Hidden lagoon.",
    image: "images/destinations/twin-lagoon.webp",
    highlights: ["Turquoise Waters", "Hidden Lagoon"],
  };

  it("round-trips a destination and trims what was typed", () => {
    expect(parseDestinationRow(toDestinationRow(DESTINATION, 2))).toEqual(DESTINATION);
    const row = toDestinationRow(
      { ...DESTINATION, name: " Twin Lagoon ", highlights: [" A ", " "] },
      0,
    );
    expect(row.name).toBe("Twin Lagoon");
    expect(row.highlights).toEqual(["A"]);
  });

  it("skips a destination without a photo", () => {
    expect(parseDestinationRow({ ...toDestinationRow(DESTINATION, 0), image: "" })).toBeNull();
  });

  it("knows uploaded destination photos", () => {
    expect(storagePathFromUrl("destination-photos/1-twin.webp")).toBe(
      "destination-photos/1-twin.webp",
    );
  });
});
