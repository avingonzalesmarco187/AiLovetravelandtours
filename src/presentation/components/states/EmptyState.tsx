import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-gold/25 bg-ink-2/70 p-8 text-center">
      <h3 className="mb-2 text-xl text-cream">{title}</h3>
      <p className="text-sm text-muted">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
