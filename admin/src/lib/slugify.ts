/* Unique id based on a name, for example twin-lagoon or twin-lagoon-2. */
export function uniqueSlug(name: string, takenIds: readonly string[], fallback: string): string {
  const base = slugify(name) || fallback;
  let id = base;
  for (let suffix = 2; takenIds.includes(id); suffix++) id = `${base.slice(0, 55)}-${suffix}`;
  return id;
}

/*
  Converts "Coron Island Tour A!" to coron-island-tour-a: lowercase letters, digits and dashes, up
  to 60 characters.
*/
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
