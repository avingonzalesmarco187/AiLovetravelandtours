type ClassValue = string | false | null | undefined;

/** Joins class names, skipping empty / falsy values: cx("a", isOn && "b") → "a b". */
export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
