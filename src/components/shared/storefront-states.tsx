"use client";

export function StorefrontSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-12"
      aria-busy="true"
      aria-label="Loading Malega Store catalog"
    >
      <div className="mb-10 h-3.5 w-full max-w-5xl rounded-full bg-ink/10 animate-pulse" />
      <div className="grid w-full max-w-5xl grid-cols-2 gap-6 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-3 rounded-xl border border-border-subtle bg-wall-highlight/60 p-4"
          >
            <div className="h-56 w-full rounded-lg bg-ink/8 animate-pulse" />
            <div className="h-4 w-2/3 rounded bg-ink/10 animate-pulse" />
            <div className="h-3 w-1/3 rounded bg-ink/8 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StorefrontErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-border-subtle bg-wall-highlight/80 px-6 py-10 text-center"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        Connection Issue
      </p>
      <h2 className="font-serif text-2xl text-ink">
        Unable to load Malega Store catalog
      </h2>
      <p className="text-sm text-muted">
        {message ?? "Please check your connection and try again."}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-wall transition-opacity hover:opacity-85"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function StorefrontEmptyState({
  onReset,
}: {
  onReset?: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-16 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        No Pieces Found
      </p>
      <h2 className="font-serif text-2xl text-ink">
        The rail is currently empty
      </h2>
      <p className="text-sm text-muted">
        No garments match your current filter or search criteria.
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-2 rounded-full border border-ink/20 px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-wall"
        >
          Reset Filters
        </button>
      )}
    </div>
  );
}
