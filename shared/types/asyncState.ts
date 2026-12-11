/*
  State of an asynchronous operation, such as a fetch or a form submission. Checking status lets
  TypeScript narrow the available fields.
*/
export type AsyncState<TData> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: TData }
  | { status: "error"; error: Error };

/* Converts any thrown value into an Error. */
export function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === "string") return new Error(value);
  return new Error("Something went wrong. Please try again.");
}
