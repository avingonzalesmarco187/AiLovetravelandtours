import type { ReactNode } from "react";

export interface PageHeaderProps {
  /* The heading. The highlighted part is shown in italic gold. */
  title: string;
  highlight: string;
  description: string;
  /* Desktop button on the right. Phones show it in the bottom bar instead. */
  action?: ReactNode;
}

/* Page title such as "Tour packages", with "packages" in italic gold. */
export function PageHeader({ title, highlight, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-start justify-between gap-6">
      <div className="min-w-0">
        <h1 className="font-serif text-4xl leading-tight text-cream lg:text-5xl">
          {title}
          {title && highlight ? " " : ""}
          {highlight && <em className="text-gold-soft">{highlight}</em>}
        </h1>
        <p className="mt-2 text-sm text-muted lg:text-base">{description}</p>
      </div>
      {action && <div className="hidden flex-none pt-2 lg:block">{action}</div>}
    </div>
  );
}
