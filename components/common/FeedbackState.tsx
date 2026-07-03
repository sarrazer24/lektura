import type { ReactNode } from "react";
import { AlertCircle, Inbox } from "lucide-react";

import { cn } from "@/lib/utils";

const stateIcons = {
  empty: Inbox,
  error: AlertCircle,
} as const;

export interface FeedbackStateProps {
  /**
   * Optional action rendered beneath the copy.
   */
  action?: ReactNode;
  /**
   * Additional class names for the container.
   */
  className?: string;
  /**
   * Supporting copy shown below the title.
   */
  description: string;
  /**
   * Visual variant that controls the icon treatment.
   */
  variant: "empty" | "error";
  /**
   * Heading shown to the user.
   */
  title: string;
}

/**
 * Shared empty and error state surface for book and library screens.
 */
export function FeedbackState({ action, className, description, title, variant }: FeedbackStateProps) {
  const Icon = variant === "error" ? stateIcons.error : stateIcons.empty;

  return (
    <div
      className={cn(
        "flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center",
        className,
      )}
    >
      <div className={cn(
        "flex size-12 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm",
        variant === "error" ? "border-destructive/30 text-destructive" : "border-border",
      )}>
        <Icon aria-hidden="true" className="size-5" />
      </div>

      <div className="space-y-2">
        <p className="text-base font-semibold tracking-tight text-foreground">{title}</p>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">{description}</p>
      </div>

      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

export function NoResultsState(props: Omit<FeedbackStateProps, "variant">) {
  return <FeedbackState {...props} variant="empty" />;
}

export function ErrorState(props: Omit<FeedbackStateProps, "variant">) {
  return <FeedbackState {...props} variant="error" />;
}
