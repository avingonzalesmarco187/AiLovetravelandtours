import type { IconLabel } from "@/domain/entities/Offer";
import { Pill } from "@/presentation/components/ui/Pill";

export interface FeatureListProps {
  features: IconLabel[];
}

/** Row of small gold pills, e.g. "❄ Air-conditioned". */
export function FeatureList({ features }: FeatureListProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {features.map((feature) => (
        <li key={feature.label}>
          <Pill size="sm">
            {feature.icon && <span aria-hidden>{feature.icon}</span>}
            {feature.label}
          </Pill>
        </li>
      ))}
    </ul>
  );
}
