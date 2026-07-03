import { BookGridSkeleton } from "@/components/books/BookGridSkeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="h-3 w-28 animate-pulse rounded-full bg-muted" />
        <div className="h-10 w-full max-w-2xl animate-pulse rounded-2xl bg-muted/80" />
        <div className="h-4 w-full max-w-3xl animate-pulse rounded-full bg-muted/60" />
      </div>
      <BookGridSkeleton />
    </main>
  );
}
