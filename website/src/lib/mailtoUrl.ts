/*
  mailto: link that opens the visitor's email app with the form already filled in, one "Label:
  value" line per field. Used when the form service is down.
*/
export function buildMailtoUrl(
  email: string,
  subject: string,
  fields: readonly (readonly [label: string, value: string])[],
): string {
  const body = fields.map(([label, value]) => `${label}: ${value}`).join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
