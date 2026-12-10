import type { Destination } from "@/domain/entities/Destination";
import type { Offer } from "@/domain/entities/Offer";
import type { PrivateTourRate } from "@/domain/entities/PrivateTourRate";
import type { ReviewScreenshot, ReviewScreenshotDraft } from "@/domain/entities/ReviewScreenshot";
import type { TourPackage } from "@/domain/entities/TourPackage";

/** The signed-in admin. */
export interface AdminUser {
  email: string;
}

/** Signing the owner in and out of the dashboard. */
export interface AdminAuth {
  /** The admin who is signed in on this browser, or null. */
  getCurrentAdmin(): Promise<AdminUser | null>;
  /** Rejects with a readable message for a wrong password or a non-admin account. */
  signIn(email: string, password: string): Promise<AdminUser>;
  signOut(): Promise<void>;
  /** Called when the session ends elsewhere (expired, signed out in another tab). */
  onSignedOut(listener: () => void): () => void;
}

/** Folders in the image store. */
export type ImageFolder =
  "tour-photos" | "review-screenshots" | "offer-photos" | "destination-photos";

export interface StoredImage {
  /** Where the file is kept (used to delete it). */
  path: string;
  /** Public URL for the website. */
  url: string;
}

export interface ImageStore {
  upload(file: Blob, folder: ImageFolder, nameHint: string): Promise<StoredImage>;
  /** Deletes stored files by path or public URL. Files that were never uploaded are ignored. */
  remove(pathsOrUrls: readonly string[]): Promise<void>;
}

/** Joiner tour packages, in the order the website shows them. */
export interface TourPackageEditor {
  getAll(): Promise<TourPackage[]>;
  /** Adds the package, or replaces the one with the same id. */
  save(tourPackage: TourPackage, sortOrder: number): Promise<void>;
  remove(id: string): Promise<void>;
  /** Saves the website order (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

export interface PrivateTourRateEditor {
  getAll(): Promise<PrivateTourRate[]>;
  /** Adds the rate (when its id is new) or replaces it. Resolves with the saved rate. */
  save(rate: PrivateTourRate, sortOrder: number): Promise<PrivateTourRate>;
  remove(id: string): Promise<void>;
}

/** Vans, ferry tickets and extra services on the Offers page. */
export interface OfferEditor {
  getAll(): Promise<Offer[]>;
  /** Adds the offer (when its id is new) or replaces it. */
  save(offer: Offer, sortOrder: number): Promise<void>;
  remove(id: string): Promise<void>;
  /** Saves the order of one section (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

/** The places on the Destinations page, in the order the website shows them. */
export interface DestinationEditor {
  getAll(): Promise<Destination[]>;
  /** Adds the destination, or replaces the one with the same id. */
  save(destination: Destination, sortOrder: number): Promise<void>;
  remove(id: string): Promise<void>;
  /** Saves the website order (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

export interface ReviewScreenshotEditor {
  getAll(): Promise<ReviewScreenshot[]>;
  add(draft: ReviewScreenshotDraft, image: { path: string }): Promise<ReviewScreenshot>;
  update(id: string, draft: ReviewScreenshotDraft): Promise<void>;
  remove(id: string): Promise<void>;
}

/** Everything the dashboard needs. Null in the app when Supabase is not configured. */
export interface AdminServices {
  auth: AdminAuth;
  images: ImageStore;
  tourPackages: TourPackageEditor;
  privateTourRates: PrivateTourRateEditor;
  offers: OfferEditor;
  destinations: DestinationEditor;
  reviewScreenshots: ReviewScreenshotEditor;
}
