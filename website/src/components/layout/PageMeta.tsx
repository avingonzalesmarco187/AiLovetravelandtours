import { SITE_INFO } from "@website/data/content/siteInfo";

export interface PageMetaProps {
  /* Page part of the tab title, like "About Coron". */
  title?: string;
  description: string;
}

/* Sets the tab title and the search description. React 19 moves these into <head> for us. */
export function PageMeta({ title, description }: PageMetaProps) {
  const fullTitle = title
    ? `${title} | ${SITE_INFO.name}`
    : `${SITE_INFO.name} | Discover Paradise in Coron, Palawan`;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
    </>
  );
}
