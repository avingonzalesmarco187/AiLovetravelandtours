type ClassValue = string | false | null | undefined;

/* Joins class names and skips empty values. cx("a", isOn && "b") returns "a b". */
export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
