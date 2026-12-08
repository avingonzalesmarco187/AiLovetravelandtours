/** Narrows a raw `<select>` value to one of the allowed options, or "" when it is not one. */
export function pickOption<T extends string>(options: readonly T[], value: string): T | "" {
  return options.find((option) => option === value) ?? "";
}
