import { ROUTES } from "@/data/content/navigation";
import { PageMeta } from "@/presentation/components/layout/PageMeta";
import { AppLinkButton } from "@/presentation/components/ui/AppLinkButton";
import { Container } from "@/presentation/components/ui/Container";

export function NotFoundPage() {
  return (
    <section className="py-32 text-center">
      <PageMeta title="Page Not Found" description="This page could not be found." />
      <Container size="md">
        <p className="mb-4 font-serif text-7xl text-gold">404</p>
        <h1 className="mb-4 text-3xl text-cream">This island isn&apos;t on our map</h1>
        <p className="mb-8 text-muted">
          The page you were looking for doesn&apos;t exist or has moved.
        </p>
        <AppLinkButton to={ROUTES.home}>Back to Home</AppLinkButton>
      </Container>
    </section>
  );
}
