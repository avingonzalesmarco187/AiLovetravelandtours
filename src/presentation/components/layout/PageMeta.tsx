import { SITE_INFO } from "@/data/content/siteInfo";

export interface PageMetaProps {
  /** Page-specific part of the browser tab title, e.g. "About Coron". */
  title?: string;
  description: string;
}

/** Sets the tab title and search description. React 19 moves these tags into <head>. */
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
