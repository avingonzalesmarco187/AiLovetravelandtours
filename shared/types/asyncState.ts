/*
  State of anything async, like a fetch or a form submit. Check status and TypeScript knows which
  fields are there.
*/
export type AsyncState<TData> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: TData }
  | { status: "error"; error: Error };

/* Turns whatever got thrown into a proper Error. */
export function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === "string") return new Error(value);
  return new Error("Something went wrong. Please try again.");
}
