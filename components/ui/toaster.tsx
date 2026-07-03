"use client";

import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type ToastVariant = "default" | "destructive";

export interface ToastInput {
  /**
   * Short title shown in the toast.
   */
  title: string;
  /**
   * Optional supporting description.
   */
  description?: string;
  /**
   * Visual style for the toast.
   */
  variant?: ToastVariant;
}

interface ToastItem extends ToastInput {
  id: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | undefined>(undefined);

function createToastId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Provides a reusable toast notification surface and a hook for triggering it.
 */
export function Toaster({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));
  }, []);

  const toast = React.useCallback(
    (input: ToastInput) => {
      const id = createToastId();

      setToasts((currentToasts) => [...currentToasts, { id, ...input }]);

      window.setTimeout(() => {
        dismiss(id);
      }, 5000);

      return id;
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}

        <ToastPrimitive.Viewport
          className={cn(
            "fixed bottom-0 right-0 z-50 flex max-h-screen w-full flex-col-reverse gap-3 p-4 sm:max-w-sm",
          )}
        >
          {toasts.map((toastItem) => (
            <ToastItemView key={toastItem.id} {...toastItem} onDismiss={() => dismiss(toastItem.id)} />
          ))}
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

function ToastItemView({
  description,
  id,
  onDismiss,
  title,
  variant = "default",
}: ToastItem & { onDismiss: () => void }) {
  const Icon = variant === "destructive" ? AlertCircle : CheckCircle2;

  return (
    <ToastPrimitive.Root
      className={cn(
        "group pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border bg-background p-4 pr-10 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:slide-out-to-right-full",
        variant === "destructive" ? "border-destructive/30" : "border-border",
      )}
      open
      onOpenChange={(open) => {
        if (!open) {
          onDismiss();
        }
      }}
    >
      <div
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full border bg-muted/40",
          variant === "destructive" ? "border-destructive/20 text-destructive" : "border-border text-foreground",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <ToastPrimitive.Title className="text-sm font-semibold text-foreground">
          {title}
        </ToastPrimitive.Title>
        {description ? (
          <ToastPrimitive.Description className="text-sm text-muted-foreground">
            {description}
          </ToastPrimitive.Description>
        ) : null}
      </div>

      <ToastPrimitive.Close
        aria-label="Dismiss notification"
        className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
      >
        <X className="size-4" aria-hidden="true" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

/**
 * Hook for triggering application-wide toast notifications.
 */
export function useToast() {
  const context = React.useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a Toaster");
  }

  return context;
}
