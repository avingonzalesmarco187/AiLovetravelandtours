import type { Review } from "@shared/domain/entities/Review";
import { cx } from "@shared/lib/classnames";

type AvatarSize = "sm" | "lg";

export interface ReviewAvatarProps {
  review: Pick<Review, "authorName" | "authorPhotoUrl">;
  size?: AvatarSize;
}

const AVATAR_SIZE: Record<AvatarSize, { box: string; text: string; pixels: number }> = {
  sm: { box: "size-11", text: "text-lg", pixels: 44 },
  lg: { box: "size-16", text: "text-2xl", pixels: 64 },
};

/* The reviewer's Google photo, or the first letter of their name when there is no photo. */
export function ReviewAvatar({ review, size = "lg" }: ReviewAvatarProps) {
  const { box, text, pixels } = AVATAR_SIZE[size];
  const ring = "shrink-0 rounded-full border-2 border-gold/40";

  if (review.authorPhotoUrl) {
    return (
      <img
        src={review.authorPhotoUrl}
        alt=""
        width={pixels}
        height={pixels}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={cx(box, ring, "object-cover")}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cx(box, ring, text, "grid place-items-center bg-gold/15 font-serif text-gold")}
    >
      {review.authorName.trim().charAt(0).toUpperCase() || "G"}
    </span>
  );
}
