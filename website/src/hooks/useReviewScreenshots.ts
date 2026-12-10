import type { ReviewScreenshot } from "@shared/domain/entities/ReviewScreenshot";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type UseLoadedListResult, useLoadedList } from "./useLoadedList";

/* Loads the review screenshots added in the dashboard. */
export function useReviewScreenshots(): UseLoadedListResult<ReviewScreenshot> {
  return useLoadedList(useRepositories().reviewScreenshots);
}
