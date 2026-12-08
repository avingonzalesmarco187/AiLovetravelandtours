/**
 * State of any asynchronous operation (data fetch, form submit).
 * A discriminated union: check `status` and TypeScript knows which fields exist.
 */
export type AsyncState<TData> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: TData }
  | { status: "error"; error: Error };

/** Narrows an unknown thrown value into a real Error. */
export function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === "string") return new Error(value);
  return new Error("Something went wrong. Please try again.");
}
