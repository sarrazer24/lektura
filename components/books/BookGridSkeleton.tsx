import { cn } from "@/lib/utils";

export interface BookGridSkeletonProps {
  /**
   * Number of placeholder cards to render.
   */
  count?: number;
  /**
   * Additional class names for the skeleton grid.
   */
  className?: string;
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="aspect-[2/3] animate-pulse bg-gradient-to-br from-muted via-muted/80 to-muted/60" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-5/6 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-2/3 animate-pulse rounded-full bg-muted/80" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-muted/80" />
      </div>
    </div>
  );
}

/**
 * Skeleton grid that mirrors the book card layout during loading.
 */
export function BookGridSkeleton({ className, count = 8 }: BookGridSkeletonProps) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}
