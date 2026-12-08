import { useCallback, useEffect, useState } from "react";
import type { PlaceReviews } from "@/domain/entities/Review";
import { ReviewsUnavailableError } from "@/domain/repositories/ReviewRepository";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type AsyncState, toError } from "@/types/asyncState";

/** Loading / error / success, plus "not-configured" when the site has no reviews to show yet. */
export type PlaceReviewsState = AsyncState<PlaceReviews> | { status: "not-configured" };

interface UsePlaceReviewsResult {
  state: PlaceReviewsState;
  retry: () => void;
}

/** Loads the business's Google rating and reviews, with a retry for failed loads. */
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
