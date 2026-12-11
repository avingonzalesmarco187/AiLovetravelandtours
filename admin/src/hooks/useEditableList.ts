import { useCallback, useEffect, useState } from "react";
import { type AsyncState, toError } from "@shared/types/asyncState";

export interface EditableList<TItem> {
  state: AsyncState<TItem[]>;
  /* Reloads the list after a save or a retry. The current list stays visible while loading. */
  reload: () => void;
}

/* Loads one dashboard list and tracks its loading, error and success states. */
export function useEditableList<TItem>(source: {
  getAll(): Promise<TItem[]>;
}): EditableList<TItem> {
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

  const reload = useCallback(() => {
    setState((current) => (current.status === "success" ? current : { status: "loading" }));
    setAttempt((count) => count + 1);
  }, []);

  return { state, reload };
}
