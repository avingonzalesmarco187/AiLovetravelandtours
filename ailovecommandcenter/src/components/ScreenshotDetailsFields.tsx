import type { ReviewScreenshotDraft } from "@shared/domain/entities/ReviewScreenshot";
import { STAR_COUNTS } from "@shared/domain/entities/Review";
import { todayIsoDate } from "@shared/lib/todayIsoDate";
import {
  FIELD_INPUT,
  FIELD_SELECT,
  FIELD_TEXTAREA,
  FormField,
} from "@shared/components/ui/FormField";

export interface ScreenshotDetailsFieldsProps {
  value: ReviewScreenshotDraft;
  onChange: (value: ReviewScreenshotDraft) => void;
  nameError?: string;
}

/* Reviewer name, star rating, date and the review text (used by screen readers). */
export function ScreenshotDetailsFields({
  value,
  onChange,
  nameError,
}: ScreenshotDetailsFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <FormField label="Reviewer's name" error={nameError} isRequired>
        {({ id, errorId, invalidClass }) => (
          <input
            id={id}
            value={value.authorName}
            onChange={(event) => onChange({ ...value, authorName: event.target.value })}
            aria-describedby={errorId}
            aria-invalid={Boolean(nameError)}
            placeholder="As shown on Google"
            className={`${FIELD_INPUT} ${invalidClass}`}
          />
        )}
      </FormField>
      <FormField label="Stars">
        {({ id, invalidClass }) => (
          <select
            id={id}
            value={value.rating}
            onChange={(event) => onChange({ ...value, rating: Number(event.target.value) })}
            className={`${FIELD_INPUT} ${FIELD_SELECT} ${invalidClass}`}
          >
            {STAR_COUNTS.map((stars) => (
              <option key={stars} value={stars}>
                {"★".repeat(stars)} ({stars})
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField label="Posted on" hint="Optional: sorts it among the reviews">
        {({ id, invalidClass }) => (
          <input
            id={id}
            type="date"
            max={todayIsoDate()}
            value={value.reviewedOn ?? ""}
            onChange={(event) =>
              onChange({ ...value, reviewedOn: event.target.value || undefined })
            }
            className={`${FIELD_INPUT} ${invalidClass}`}
          />
        )}
      </FormField>
      <FormField
        label="What the review says"
        hint="Optional. Read aloud to blind visitors and seen by Google search."
        isFullWidth
        className="sm:col-span-3"
      >
        {({ id, invalidClass }) => (
          <textarea
            id={id}
            value={value.altText}
            onChange={(event) => onChange({ ...value, altText: event.target.value })}
            maxLength={1000}
            className={`${FIELD_INPUT} ${FIELD_TEXTAREA} ${invalidClass}`}
          />
        )}
      </FormField>
    </div>
  );
}
