import { useCallback, useEffect, useState } from "react";
import type { PlaceReviews } from "@shared/domain/entities/Review";
import { ReviewsUnavailableError } from "@website/domain/repositories/ReviewRepository";
import { useRepositories } from "@website/providers/RepositoriesContext";
import { type AsyncState, toError } from "@shared/types/asyncState";

/* Loading, error and success states, plus not-configured when no reviews are available yet. */
export type PlaceReviewsState = AsyncState<PlaceReviews> | { status: "not-configured" };

interface UsePlaceReviewsResult {
  state: PlaceReviewsState;
  retry: () => void;
}

/* Loads the Google rating and reviews, with retry if loading fails. */
export function usePlaceReviews(): UsePlaceReviewsResult {
  const { reviews } = useRepositories();
  const [state, setState] = useState<PlaceReviewsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    reviews
      .getPlaceReviews()
      .then((data) => isCurrent && setState({ status: "success", data }))
      .catch((error: unknown) => {
        if (!isCurrent) return;
        setState(
          error instanceof ReviewsUnavailableError
            ? { status: "not-configured" }
            : { status: "error", error: toError(error) },
        );
      });

    return () => {
      isCurrent = false;
    };
  }, [reviews, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
