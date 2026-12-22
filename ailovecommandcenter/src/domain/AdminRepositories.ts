import type { StaffPresence } from "@shared/data/supabase/StaffPresence";
import type { Destination } from "@shared/domain/entities/Destination";
import type { Offer } from "@shared/domain/entities/Offer";
import type { PrivateTourRate } from "@shared/domain/entities/PrivateTourRate";
import type {
  ReviewScreenshot,
  ReviewScreenshotDraft,
} from "@shared/domain/entities/ReviewScreenshot";
import type { TourPackage } from "@shared/domain/entities/TourPackage";

/* The currently signed-in user. */
export interface AdminUser {
  email: string;
  /* Full name from the staff account, if one was entered. */
  name?: string;
}

/* Signs the owner in and out. */
export interface AdminAuth {
  /* The admin signed in on this browser, or null. */
  getCurrentAdmin(): Promise<AdminUser | null>;
  /* Throws a readable message for a wrong password or an account without admin access. */
  signIn(email: string, password: string): Promise<AdminUser>;
  signOut(): Promise<void>;
  /*
    Called when the session ends elsewhere, for example when it expires or the owner signs out in
    another tab.
  */
  onSignedOut(listener: () => void): () => void;
}

/* Folders in the image bucket. */
export type ImageFolder =
  "tour-photos" | "review-screenshots" | "offer-photos" | "destination-photos";

export interface StoredImage {
  /* Storage path of the file. Required to delete it. */
  path: string;
  /* Public URL used by the website. */
  url: string;
}

export interface ImageStore {
  upload(file: Blob, folder: ImageFolder, nameHint: string): Promise<StoredImage>;
  /*
    Deletes files by storage path or public URL. Files that were not uploaded through the dashboard
    are skipped.
  */
  remove(pathsOrUrls: readonly string[]): Promise<void>;
}

/* Joiner tour packages, in website order. */
export interface TourPackageEditor {
  getAll(): Promise<TourPackage[]>;
  /* Adds the package, or replaces the existing package with the same id. */
  save(tourPackage: TourPackage, sortOrder: number): Promise<void>;
  remove(id: string): Promise<void>;
  /* Saves the display order (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

export interface PrivateTourRateEditor {
  getAll(): Promise<PrivateTourRate[]>;
  /* Adds the rate if the id is new, otherwise replaces it. Returns the saved rate. */
  save(rate: PrivateTourRate, sortOrder: number): Promise<PrivateTourRate>;
  remove(id: string): Promise<void>;
  /* Saves the display order (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

/* Van transfers, ferry tickets and extra services for the Offers page. */
export interface OfferEditor {
  getAll(): Promise<Offer[]>;
  /* Adds the offer if the id is new, otherwise replaces it. */
  save(offer: Offer, sortOrder: number): Promise<void>;
  remove(id: string): Promise<void>;
  /* Saves the display order of one section (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

/* Destinations for the Destinations page, in website order. */
export interface DestinationEditor {
  getAll(): Promise<Destination[]>;
  /* Adds the destination, or replaces the existing destination with the same id. */
  save(destination: Destination, sortOrder: number): Promise<void>;
  remove(id: string): Promise<void>;
  /* Saves the display order (ids, first to last). */
  reorder(ids: readonly string[]): Promise<void>;
}

export interface ReviewScreenshotEditor {
  getAll(): Promise<ReviewScreenshot[]>;
  add(draft: ReviewScreenshotDraft, image: { path: string }): Promise<ReviewScreenshot>;
  update(id: string, draft: ReviewScreenshotDraft): Promise<void>;
  remove(id: string): Promise<void>;
}

/* Everything the dashboard needs. Null when Supabase is not configured. */
export interface AdminServices {
  auth: AdminAuth;
  /* Reports that the admin is online, for the Activity page in the AiLove System. */
  presence?: StaffPresence;
  images: ImageStore;
  tourPackages: TourPackageEditor;
  privateTourRates: PrivateTourRateEditor;
  offers: OfferEditor;
  destinations: DestinationEditor;
  reviewScreenshots: ReviewScreenshotEditor;
}
