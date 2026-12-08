import type { ReviewScreenshot } from "@/domain/entities/ReviewScreenshot";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/** Loads the review screenshots added in the admin dashboard. */
export function useReviewScreenshots(): UseLoadedListResult<ReviewScreenshot> {
  return useLoadedList(useRepositories().reviewScreenshots);
}
