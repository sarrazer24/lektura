/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import * as React from "react";

import { ErrorState } from "@/components/common/FeedbackState";
import { BookCard } from "@/components/books/BookCard";
import { BookGrid } from "@/components/books/BookGrid";
import { BookGridSkeleton } from "@/components/books/BookGridSkeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { getLibraryBooks, removeLibraryBook, updateLibraryReadingStatus } from "@/actions/library";
import type { ReadingStatus } from "@/services/library";
import type { Book } from "@/types/book";
import type { UserBook } from "@prisma/client";

type LibraryBookView = Book & {
  status: ReadingStatus;
  coverUrl?: string | null;
};

const readingStatuses: Array<{ label: string; value: ReadingStatus }> = [
  { label: "To read", value: "to-read" },
  { label: "Reading", value: "reading" },
  { label: "Finished", value: "finished" },
];

function toBook(userBook: UserBook): LibraryBookView {
  return {
    id: userBook.openLibraryId,
    title: userBook.title,
    authors: [{ name: userBook.author }],
    description: undefined,
    editionCount: undefined,
    firstPublishYear: undefined,
    pageCount: userBook.pageCount ?? undefined,
    subtitle: undefined,
    subjects: userBook.genres.map((genre) => ({ key: genre.toLowerCase().replace(/\s+/g, "_"), name: genre })),
    status: userBook.status as ReadingStatus,
    coverUrl: userBook.coverUrl,
  };
}

export default function LibraryPage() {
  const [books, setBooks] = React.useState<UserBook[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const { toast } = useToast();

  const loadBooks = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getLibraryBooks();

    if (result.ok) {
      setBooks(result.data);
      setError(null);
    } else {
      setBooks([]);
      setError(result.error);
      toast({
        title: "Unable to load library",
        description: result.error,
        variant: "destructive",
      });
    }

    setLoading(false);
  }, []);

  React.useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  const handleStatusChange = React.useCallback(async (openLibraryId: string, status: ReadingStatus) => {
    setPendingId(openLibraryId);

    const result = await updateLibraryReadingStatus(openLibraryId, status);

    if (result.ok && result.data) {
      setBooks((currentBooks) =>
        currentBooks.map((book) =>
          book.openLibraryId === openLibraryId
            ? { ...book, status: result.data?.status ?? status, finishedAt: result.data?.finishedAt ?? null }
            : book,
        ),
      );
      toast({
        title: "Status updated",
        description: `Reading status updated to ${status.replace("-", " ")}.`,
      });
    } else if (result.ok && !result.data) {
      setError("The selected book could not be updated.");
      toast({
        title: "Unable to update status",
        description: "The selected book could not be updated.",
        variant: "destructive",
      });
    } else if (!result.ok) {
      setError(result.error);
      toast({
        title: "Unable to update status",
        description: result.error,
        variant: "destructive",
      });
    }

    setPendingId(null);
  }, []);

  const handleRemoveBook = React.useCallback(async (openLibraryId: string) => {
    setPendingId(openLibraryId);

    const result = await removeLibraryBook(openLibraryId);

    if (result.ok && result.data) {
      setBooks((currentBooks) => currentBooks.filter((book) => book.openLibraryId !== openLibraryId));
      toast({
        title: "Book removed",
        description: "The book was removed from your library.",
      });
    } else if (result.ok && !result.data) {
      setError("The selected book could not be removed.");
      toast({
        title: "Unable to remove book",
        description: "The selected book could not be removed.",
        variant: "destructive",
      });
    } else {
      setError(result.error);
      toast({
        title: "Unable to remove book",
        description: result.error,
        variant: "destructive",
      });
    }

    setPendingId(null);
  }, []);

  const displayBooks = books.map(toBook);
  const booksById = React.useMemo(
    () => new Map(books.map((book) => [book.openLibraryId, book])),
    [books],
  );

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="h-3 w-28 animate-pulse rounded-full bg-muted" />
            <div className="h-10 w-full max-w-xl animate-pulse rounded-2xl bg-muted/80" />
            <div className="h-4 w-full max-w-3xl animate-pulse rounded-full bg-muted/60" />
          </div>
          <BookGridSkeleton />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState
          action={
            <Button type="button" variant="secondary" onClick={loadBooks}>
              Try again
            </Button>
          }
          description={error}
          title="Unable to load library"
        />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
          Your library
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Saved books</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Manage your saved books, update reading progress, or jump into a book detail view.
        </p>
      </header>

      <BookGrid
        books={displayBooks}
        emptyTitle="Your library is empty"
        emptyDescription="Add books from search to start building your reading list."
        renderBook={(book) => {
          const savedBook = booksById.get(book.id);

          if (!savedBook) {
            return <BookCard key={book.id} book={book} href={`/books/${book.id}`} />;
          }

          return (
            <BookCard
              key={book.id}
              book={book}
              coverSrc={savedBook.coverUrl}
              href={`/books/${book.id}`}
              actions={
                <div className="space-y-3">
                  <label className="block space-y-2 text-sm font-medium text-foreground">
                    <span className="sr-only">Reading status for {book.title}</span>
                    <select
                      aria-label={`Update reading status for ${book.title}`}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-ring/20"
                      disabled={pendingId === savedBook.openLibraryId}
                      value={savedBook.status}
                      onChange={(event) => handleStatusChange(savedBook.openLibraryId, event.target.value as ReadingStatus)}
                    >
                      {readingStatuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <Button
                    className="w-full"
                    disabled={pendingId === savedBook.openLibraryId}
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemoveBook(savedBook.openLibraryId)}
                  >
                    Remove book
                  </Button>
                </div>
              }
            />
          );
        }}
      />
    </main>
  );
}

