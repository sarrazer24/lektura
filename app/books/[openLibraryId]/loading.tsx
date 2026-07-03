import { BookDetailsSkeleton } from "@/components/books/BookDetailsSkeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <BookDetailsSkeleton />
    </main>
  );
}
