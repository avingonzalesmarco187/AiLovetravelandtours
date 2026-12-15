import type { ReactNode } from "react";
import { SITE_INFO } from "@website/data/content/siteInfo";
import { assetUrl } from "@shared/lib/assetUrl";

export interface LetterheadProps {
  title: string;
  /* Lines under the title, such as the tour date and the time the report was generated. */
  children?: ReactNode;
}

/* Business name, logo and contact details printed at the top of every page. */
export function Letterhead({ title, children }: LetterheadProps) {
  return (
    <header className="mb-5 flex flex-wrap items-start gap-4 border-b-2 border-zinc-900 pb-4">
      <img src={assetUrl(SITE_INFO.logo)} alt="" className="size-16 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="font-serif text-xl font-semibold text-zinc-900">{SITE_INFO.name}</p>
        <p className="text-[11px] text-zinc-600">{SITE_INFO.addressShort}</p>
        <p className="text-[11px] text-zinc-600">
          {SITE_INFO.phone} · {SITE_INFO.email}
        </p>
      </div>
      <div className="text-right">
        <h1 className="font-serif text-xl font-semibold text-zinc-900 uppercase">{title}</h1>
        <div className="text-[11px] text-zinc-600">{children}</div>
      </div>
    </header>
  );
}
