import { AppButton } from "@/presentation/components/ui/AppButton";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorState({ title = "Something went wrong", message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-lg rounded-2xl border border-danger/40 bg-danger/8 p-8 text-center"
    >
      <h3 className="mb-2 text-xl text-cream">{title}</h3>
      <p className="mb-6 text-sm text-muted">{message}</p>
      <AppButton variant="outline" onClick={onRetry}>
        Try again
      </AppButton>
    </div>
  );
}
