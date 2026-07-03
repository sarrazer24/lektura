import { cn } from "@/lib/utils";
import type { Book } from "@/types/book";
import { FeedbackState } from "@/components/common/FeedbackState";

import { BookCard } from "./BookCard";
import type { ReactNode } from "react";
import * as React from "react";

export interface BookGridProps {
  /**
   * Optional custom class names for the grid container.
   */
  className?: string;
  /**
   * Empty state description displayed when no books are available.
   */
  emptyDescription?: string;
  /**
   * Empty state heading displayed when no books are available.
   */
  emptyTitle?: string;
  /**
   * Normalized books to render.
   */
  books: Book[];
  /**
   * Optional custom renderer for each book item.
   */
  renderBook?: (book: Book) => ReactNode;
}

/**
 * Responsive grid for rendering reusable book cards.
 */
export function BookGrid({
  className,
  emptyDescription = "Try a different search or check back later.",
  emptyTitle = "No books found",
  books,
  renderBook,
}: BookGridProps) {
  if (books.length === 0) {
    return (
      <FeedbackState
        className={className}
        description={emptyDescription}
        title={emptyTitle}
        variant="empty"
      />
    );
  }

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", className)}>
      {books.map((book) => (
        <React.Fragment key={book.id}>{renderBook ? renderBook(book) : <BookCard book={book} />}</React.Fragment>
      ))}
    </div>
  );
}