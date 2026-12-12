import type { IconLabel } from "@shared/domain/entities/Offer";
import { Pill } from "@shared/components/ui/Pill";

export interface FeatureListProps {
  features: IconLabel[];
}

/* Row of small gold pills, for example "❄ Air-conditioned". */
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
