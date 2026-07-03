import Image from "next/image";

import { getCover } from "@/services/openlibrary";
import { cn } from "@/lib/utils";
import type { Covers } from "@/types/book";

export interface BookCoverProps {
  /**
   * Accessible label used for the image and fallback state.
   */
  alt?: string;
  /**
   * Optional wrapper class names for layout and sizing.
   */
  className?: string;
  /**
   * Normalized Open Library cover metadata.
   */
  cover?: Covers | null;
  /**
   * Text shown when no cover image is available.
   */
  fallbackLabel?: string;
  /**
   * Optional class names for the rendered image element.
   */
  imageClassName?: string;
  /**
   * Preload the image when it is above the fold.
   */
  priority?: boolean;
  /**
   * Responsive image sizing hint passed to Next Image.
   */
  sizes?: string;
  /**
   * Direct image URL override when the caller already resolved a cover URL.
   */
  src?: string | null;
  /**
   * Book title used as the default accessible label and fallback copy.
   */
  title: string;
}

function resolveCoverSrc(cover: Covers | null | undefined, src: string | null | undefined): string | null {
  if (src) {
    return src;
  }

  if (cover?.coverId) {
    return getCover(cover.coverId);
  }

  if (cover?.coverEditionKey) {
    return `https://covers.openlibrary.org/b/olid/${encodeURIComponent(cover.coverEditionKey)}-M.jpg`;
  }

  return null;
}

/**
 * Reusable Open Library book cover renderer with a graceful fallback state.
 */
export function BookCover({
  alt,
  className,
  cover,
  fallbackLabel,
  imageClassName,
  priority = false,
  sizes = "(max-width: 640px) 40vw, (max-width: 1024px) 25vw, 180px",
  src,
  title,
}: BookCoverProps) {
  const resolvedSrc = resolveCoverSrc(cover, src);
  const accessibleLabel = alt ?? `${title} cover`;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-muted text-muted-foreground shadow-sm aspect-[2/3]",
        className,
      )}
    >
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-muted via-muted/80 to-muted/60" />

      {resolvedSrc ? (
        <Image
          fill
          alt={accessibleLabel}
          className={cn("object-cover transition-opacity duration-300", imageClassName)}
          priority={priority}
          sizes={sizes}
          src={resolvedSrc}
        />
      ) : (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground/70">
            {fallbackLabel ?? "No cover"}
          </span>
          <span className="line-clamp-4 text-sm font-medium leading-snug text-foreground/85">
            {title}
          </span>
        </div>
      )}
    </div>
  );
}