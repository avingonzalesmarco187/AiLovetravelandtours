import { useCallback, useEffect, useState } from "react";
import { type AsyncState, toError } from "@shared/types/asyncState";

export interface EditableList<TItem> {
  state: AsyncState<TItem[]>;
  /* Reload the list, after a save or a retry. The old list stays on screen meanwhile. */
  reload: () => void;
}

/* Loads one of the dashboard lists and tracks loading, error and success. */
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
