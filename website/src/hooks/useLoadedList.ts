import { useCallback, useEffect, useState } from "react";
import { type AsyncState, toError } from "@shared/types/asyncState";

interface ListSource<TItem> {
  getAll(): Promise<TItem[]>;
}

export interface UseLoadedListResult<TItem> {
  state: AsyncState<TItem[]>;
  retry: () => void;
}

/* Loads a list from a repository with loading, error and success states, plus retry. */
export function useLoadedList<TItem>(source: ListSource<TItem>): UseLoadedListResult<TItem> {
  const [state, setState] = useState<AsyncState<TItem[]>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    source
      .getAll()
      .then((data) => isCurrent && setState({ status: "success", data }))
      .catch((error: unknown) => isCurrent && setState({ status: "error", error: toError(error) }));

    return () => {
      isCurrent = false;
    };
  }, [source, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
