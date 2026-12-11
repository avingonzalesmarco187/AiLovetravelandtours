/* Narrows a raw <select> value to one of the allowed options, or "" if it is not one of them. */
export function pickOption<T extends string>(options: readonly T[], value: string): T | "" {
  return options.find((option) => option === value) ?? "";
}
