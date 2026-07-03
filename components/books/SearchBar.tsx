"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SearchBarProps {
  /**
   * Accessible label for the search field.
   */
  ariaLabel?: string;
  /**
   * Optional class names for the outer container.
   */
  className?: string;
  /**
   * Controlled search value.
   */
  value: string;
  /**
   * Called whenever the input value changes.
   */
  onChange: (value: string) => void;
  /**
   * Called when the clear button is pressed.
   */
  onClear: () => void;
  /**
   * Placeholder text shown in the input.
   */
  placeholder?: string;
  /**
   * Indicates that search is in progress.
   */
  loading?: boolean;
  /**
   * Optional name for the input element.
   */
  name?: string;
  /**
   * Optional id for the input element.
   */
  id?: string;
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 20 20" className="size-4 shrink-0 text-muted-foreground">
      <path
        d="M9.167 15a5.833 5.833 0 1 0 0-11.667 5.833 5.833 0 0 0 0 11.667Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        d="m13.333 13.333 3.334 3.334"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      className="size-4 shrink-0 animate-spin text-muted-foreground"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

/**
 * Reusable controlled search field with clear and loading affordances.
 */
export function SearchBar({
  ariaLabel = "Search books",
  className,
  id,
  loading = false,
  name = "query",
  onChange,
  onClear,
  placeholder = "Search books, authors, or subjects",
  value,
}: SearchBarProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const showClearButton = value.length > 0 && !loading;

  return (
    <div className={cn("w-full", className)}>
      <label className="sr-only" htmlFor={inputId}>
        {ariaLabel}
      </label>

      <div className="flex items-center gap-2 rounded-2xl border border-border bg-background px-3 py-2 shadow-sm transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
        <SearchIcon />

        <input
          aria-label={ariaLabel}
          className="h-9 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          id={inputId}
          name={name}
          placeholder={placeholder}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />

        {loading ? (
          <div aria-live="polite" aria-label="Searching" className="flex items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : null}

        {showClearButton ? (
          <Button
            aria-label="Clear search"
            className="shrink-0"
            size="icon-xs"
            type="button"
            variant="ghost"
            onClick={onClear}
          >
            <span aria-hidden="true">×</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}