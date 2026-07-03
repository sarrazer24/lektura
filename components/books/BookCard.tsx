import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { Book } from "@/types/book";
import { BookCover } from "./BookCover";

export interface BookCardProps {
  /**
   * Optional custom class names for the card container.
   */
  className?: string;
  /**
   * The normalized book to render.
   */
  book: Book;
  /**
   * Optional custom class names for the cover wrapper.
   */
  coverClassName?: string;
  /**
   * Optional direct cover image URL override.
   */
  coverSrc?: string | null;
  /**
   * Destination URL when the card should behave like a link.
   */
  href?: string;
  /**
   * Click handler when the card should behave like a button.
   */
  onClick?: () => void;
  /**
   * Optional interactive actions rendered beneath the main book summary.
   */
  actions?: ReactNode;
}

function formatAuthorName(book: Book): string {
  if (book.authors.length === 0) {
    return "Unknown author";
  }

  return book.authors.map((author) => author.name).join(", ");
}

function formatPublicationYear(book: Book): string {
  if (!book.firstPublishYear) {
    return "First published: Unknown";
  }

  return `First published: ${book.firstPublishYear}`;
}

/**
 * Reusable clickable book summary card for lists, grids, and recommendations.
 */
export function BookCard({ className, book, coverClassName, coverSrc, href, onClick, actions }: BookCardProps) {
  const primaryContent = (
    <div className="flex flex-1 flex-col gap-2 p-4">
      <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight">
        {book.title}
      </h3>

      <div className="space-y-1 text-sm text-muted-foreground">
        <p className="line-clamp-2">{formatAuthorName(book)}</p>
        <p>{formatPublicationYear(book)}</p>
      </div>
    </div>
  );

  const cover = (
    <BookCover
      alt={`${book.title} cover`}
      className={cn("w-full rounded-none border-0 border-b border-border shadow-none", coverClassName)}
      cover={book.covers}
      imageClassName="group-hover:scale-[1.03]"
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
      src={coverSrc}
      title={book.title}
    />
  );

  const interactiveContent = href ? (
    <Link
      aria-label={`${book.title} by ${formatAuthorName(book)}`}
      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      href={href}
    >
      {cover}
      {primaryContent}
    </Link>
  ) : onClick ? (
    <button
      aria-label={`${book.title} by ${formatAuthorName(book)}`}
      className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      type="button"
      onClick={onClick}
    >
      {cover}
      {primaryContent}
    </button>
  ) : (
    <>
      {cover}
      {primaryContent}
    </>
  );

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className,
      )}
    >
      {interactiveContent}

      {actions ? <div className="border-t border-border p-4">{actions}</div> : null}
    </article>
  );
}