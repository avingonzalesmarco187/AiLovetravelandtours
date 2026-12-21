import type { ReactNode } from "react";

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /* Small link above the title, such as Back to month. */
  eyebrow?: ReactNode;
}

/*
  Page title in the house style: the last word is set in gold italics, as in Booking *calendar*. A
  one-word title is all gold italics.
*/
export function PageTitle({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  const last = words.pop() ?? "";
  return (
    <h1 className="font-serif text-4xl leading-tight text-cream sm:text-5xl">
      {words.length > 0 && `${words.join(" ")} `}
      <em className="text-gold">{last}</em>
    </h1>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start gap-4 print:hidden">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 text-sm font-semibold text-gold">{eyebrow}</div>}
        <PageTitle title={title} />
        {description && <p className="mt-2 text-[0.95rem] text-muted">{description}</p>}
      </div>
      {actions && <div className="ml-auto flex flex-wrap items-center gap-3 pt-2">{actions}</div>}
    </div>
  );
}
