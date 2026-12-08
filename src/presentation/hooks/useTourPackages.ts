import { useCallback, useEffect, useState } from "react";
import type { TourPackage } from "@/domain/entities/TourPackage";
import { useRepositories } from "@/presentation/providers/RepositoriesContext";
import { type AsyncState, toError } from "@/types/asyncState";

interface UseTourPackagesResult {
  state: AsyncState<TourPackage[]>;
  retry: () => void;
}

/** Loads tour packages and exposes loading / error / success state plus a retry. */
export function useTourPackages(): UseTourPackagesResult {
  const { tourPackages } = useRepositories();
  const [state, setState] = useState<AsyncState<TourPackage[]>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    tourPackages
      .getAll()
      .then((data) => isCurrent && setState({ status: "success", data }))
      .catch((error: unknown) => isCurrent && setState({ status: "error", error: toError(error) }));

    return () => {
      isCurrent = false;
    };
  }, [tourPackages, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
