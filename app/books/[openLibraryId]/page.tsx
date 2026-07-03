"use client";

import * as React from "react";

import { ErrorState, NoResultsState } from "@/components/common/FeedbackState";
import { BookCover } from "@/components/books/BookCover";
import { BookDetailsSkeleton } from "@/components/books/BookDetailsSkeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { addLibraryBook } from "@/actions/library";
import { getCover, getBook } from "@/services/openlibrary";
import type { Book } from "@/types/book";

type PageParams = {
  openLibraryId: string;
};

function formatPageCount(book: Book): string {
  if (typeof book.pageCount !== "number") {
    return "Unavailable";
  }

  return `${book.pageCount.toLocaleString()} pages`;
}

function formatPublicationInfo(book: Book): string {
  if (book.firstPublishYear) {
    return `First published ${book.firstPublishYear}`;
  }

  return "Publication date unavailable";
}

export default function BookDetailsPage({ params }: { params: PageParams }) {
  const openLibraryId = params.openLibraryId;
  const [book, setBook] = React.useState<Book | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    let isActive = true;

    const loadBook = async () => {
      setLoading(true);
      setError(null);

      const result = await getBook(openLibraryId);

      if (!isActive) {
        return;
      }

      if (result.ok) {
        setBook(result.data);
        setError(null);
      } else {
        setBook(null);
        setError(result.error.message);
        toast({
          title: "Unable to load book",
          description: result.error.message,
          variant: "destructive",
        });
      }

      setLoading(false);
    };

    void loadBook();

    return () => {
      isActive = false;
    };
  }, [openLibraryId, toast]);

  const handleRetry = React.useCallback(() => {
    setLoading(true);
    setError(null);

    void (async () => {
      const result = await getBook(openLibraryId);

      if (result.ok) {
        setBook(result.data);
      } else {
        setBook(null);
        setError(result.error.message);
        toast({
          title: "Unable to load book",
          description: result.error.message,
          variant: "destructive",
        });
      }

      setLoading(false);
    })();
  }, [openLibraryId, toast]);

  const handleAddBook = React.useCallback(async () => {
    if (!book) {
      return;
    }

    setSaving(true);

    const result = await addLibraryBook({
      openLibraryId: book.id,
      title: book.title,
      author: book.authors.length > 0 ? book.authors.map((author) => author.name).join(", ") : "Unknown author",
      coverUrl: book.covers?.coverId ? getCover(book.covers.coverId) : undefined,
      pageCount: book.pageCount ?? undefined,
      genres: book.subjects.map((subject) => subject.name),
      status: "to-read",
    });

    if (result.ok) {
      toast({
        title: "Book added",
        description: `${book.title} was added to your library.`,
      });
    } else {
      toast({
        title: "Unable to add book",
        description: result.error,
        variant: "destructive",
      });
    }

    setSaving(false);
  }, [book, toast]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <BookDetailsSkeleton />
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState
          action={
            <Button type="button" variant="secondary" onClick={handleRetry}>
              Try again
            </Button>
          }
          description={error}
          title="Unable to load book"
        />
      </main>
    );
  }

  if (!book) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <NoResultsState
          description="The requested Open Library work could not be resolved."
          title="No book found"
        />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <BookCover
          alt={`${book.title} cover`}
          className="mx-auto w-full max-w-[320px] lg:max-w-none"
          cover={book.covers}
          priority
          sizes="(max-width: 1024px) 60vw, 280px"
          title={book.title}
        />

        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
              Open Library Work
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {book.title}
            </h1>
            <p className="text-base text-muted-foreground">
              {book.authors.length > 0 ? book.authors.map((author) => author.name).join(", ") : "Unknown author"}
            </p>

            <Button type="button" className="mt-4 w-full sm:w-auto" onClick={handleAddBook} disabled={saving}>
              {saving ? "Adding..." : "Add to library"}
            </Button>
          </div>

          {book.description ? (
            <section className="space-y-2">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Description</h2>
              <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {book.description}
              </p>
            </section>
          ) : (
            <section className="space-y-2">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Description</h2>
              <p className="text-sm text-muted-foreground">No description available.</p>
            </section>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Publication info
              </h2>
              <p className="mt-2 text-sm text-foreground">{formatPublicationInfo(book)}</p>
            </section>

            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Page count
              </h2>
              <p className="mt-2 text-sm text-foreground">{formatPageCount(book)}</p>
            </section>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Subjects</h2>
        {book.subjects.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {book.subjects.map((subject) => (
              <span
                key={subject.key}
                className="rounded-full border border-border bg-muted px-3 py-1 text-sm text-muted-foreground"
              >
                {subject.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No subjects available.</p>
        )}
      </section>
    </main>
  );
}