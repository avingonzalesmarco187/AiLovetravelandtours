/** An id made from a name that no other item uses ("twin-lagoon", "twin-lagoon-2", …). */
export function uniqueSlug(name: string, takenIds: readonly string[], fallback: string): string {
  const base = slugify(name) || fallback;
  let id = base;
  for (let suffix = 2; takenIds.includes(id); suffix++) id = `${base.slice(0, 55)}-${suffix}`;
  return id;
}

/** "Coron Island Tour A!" → "coron-island-tour-a" (lowercase, a–z, 0–9 and dashes, max 60). */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}
