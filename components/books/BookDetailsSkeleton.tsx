import { cn } from "@/lib/utils";

export interface BookDetailsSkeletonProps {
  /**
   * Additional class names for the skeleton wrapper.
   */
  className?: string;
}

/**
 * Skeleton layout for the book details page.
 */
export function BookDetailsSkeleton({ className }: BookDetailsSkeletonProps) {
  return (
    <div className={cn("space-y-8", className)}>
      <section className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:max-w-none">
          <div className="aspect-[2/3] animate-pulse bg-gradient-to-br from-muted via-muted/80 to-muted/60" />
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="h-3 w-36 animate-pulse rounded-full bg-muted" />
            <div className="h-10 w-full max-w-2xl animate-pulse rounded-2xl bg-muted/80" />
            <div className="h-4 w-64 animate-pulse rounded-full bg-muted/80" />
          </div>

          <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
            <div className="h-4 w-32 animate-pulse rounded-full bg-muted" />
            <div className="space-y-2 pt-2">
              <div className="h-3 w-full animate-pulse rounded-full bg-muted/80" />
              <div className="h-3 w-11/12 animate-pulse rounded-full bg-muted/80" />
              <div className="h-3 w-10/12 animate-pulse rounded-full bg-muted/80" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="h-3 w-28 animate-pulse rounded-full bg-muted" />
              <div className="mt-3 h-4 w-40 animate-pulse rounded-full bg-muted/80" />
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
              <div className="mt-3 h-4 w-24 animate-pulse rounded-full bg-muted/80" />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="h-5 w-28 animate-pulse rounded-full bg-muted" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-8 w-24 animate-pulse rounded-full bg-muted/80" />
          ))}
        </div>
      </section>
    </div>
  );
}
