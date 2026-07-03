"use client";

import * as React from "react";

import { ErrorState, NoResultsState } from "@/components/common/FeedbackState";
import { BookGrid } from "@/components/books/BookGrid";
import { BookGridSkeleton } from "@/components/books/BookGridSkeleton";
import { SearchBar } from "@/components/books/SearchBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import { useDebounce } from "@/hooks/useDebounce";
import { searchBooks } from "@/services/openlibrary";
import type { Book } from "@/types/book";

export default function SearchPage() {
  const [query, setQuery] = React.useState("");
  const { data: books, error, loading, reset, run } = useAsyncResource<Book[]>([]);
  const { toast } = useToast();
  const debouncedQuery = useDebounce(query, 400);

  React.useEffect(() => {
    const trimmedQuery = debouncedQuery.trim();

    if (!trimmedQuery) {
      reset();
      return;
    }

    void run(async () => {
      const result = await searchBooks(trimmedQuery);

      if (!result.ok) {
        throw new Error(result.error.message);
      }

      return result.data;
    });
  }, [debouncedQuery, reset, run]);

  const handleClear = React.useCallback(() => {
    setQuery("");
    reset();
  }, [reset]);

  const handleRetry = React.useCallback(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return;
    }

    void run(async () => {
      const result = await searchBooks(trimmedQuery);

      if (!result.ok) {
        throw new Error(result.error.message);
      }

      return result.data;
    });
  }, [query, run]);

  React.useEffect(() => {
    if (!error) {
      return;
    }

    toast({
      title: "Search failed",
      description: error,
      variant: "destructive",
    });
  }, [error, toast]);

  const trimmedQuery = query.trim();
  const hasSearchText = trimmedQuery.length > 0;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">
          Open Library
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Search books</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Find books by title, author, or subject and browse the results in a responsive grid.
        </p>
      </header>

      <SearchBar
        loading={loading}
        value={query}
        onChange={setQuery}
        onClear={handleClear}
      />

      {error ? (
        <ErrorState
          action={
            <Button type="button" variant="secondary" onClick={handleRetry}>
              Try again
            </Button>
          }
          description={error}
          title="Unable to search books"
        />
      ) : null}

      {!error && loading ? <BookGridSkeleton /> : null}

      {!error && !loading && !hasSearchText ? (
        <NoResultsState
          description="Enter a title, author, or subject to explore results from Open Library."
          title="Search for a book"
        />
      ) : null}

      {!error && !loading && hasSearchText ? <BookGrid books={books} /> : null}
    </main>
  );
}