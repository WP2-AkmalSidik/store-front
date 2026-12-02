"use client";

export function StorefrontSkeleton() {
  return (
    <div
      className="flex w-full flex-col items-center py-6"
      aria-busy="true"
      aria-label="Loading Malega Store catalog"
    >
      {/* Desktop Rail Skeleton (>= 860px / md+) */}
      <div className="hidden w-full max-w-[1200px] flex-col items-center px-4 md:flex">
        <div className="relative h-[460px] w-full">
          {/* Gold-tinted Rail Bar Skeleton */}
          <div className="relative top-10 h-3.5 w-full rounded-full bg-gold/35 animate-pulse">
            <span className="absolute -left-1 -top-3 h-9 w-5 rounded bg-gold-deep/30" />
            <span className="absolute -right-1 -top-3 h-9 w-5 rounded bg-gold-deep/30" />
          </div>

          {/* Hanging Garment Silhouettes */}
          <div className="mt-14 flex items-start justify-center gap-10 px-10">
            {[
              { w: "w-48", h: "h-80", front: true },
              { w: "w-16", h: "h-80", front: false },
              { w: "w-16", h: "h-80", front: false },
              { w: "w-16", h: "h-80", front: false },
              { w: "w-16", h: "h-80", front: false },
              { w: "w-16", h: "h-80", front: false },
              { w: "w-16", h: "h-80", front: false },
              { w: "w-16", h: "h-80", front: false },
            ].map((item, idx) => (
              <div key={idx} className="relative flex flex-col items-center">
                {/* Hook */}
                <div className="h-6 w-4 rounded-t-full border-2 border-b-0 border-gold/50 animate-pulse" />
                {/* Garment body */}
                <div
                  className={`${item.w} ${item.h} rounded-b-2xl rounded-t-lg bg-ink/8 animate-pulse`}
                />
                {item.front && (
                  <div className="absolute right-3 top-14 h-14 w-10 -rotate-3 rounded bg-wall-highlight shadow-sm ring-1 ring-gold/40 animate-pulse" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Caption & Hint Skeleton */}
        <div className="mt-4 flex items-center gap-3">
          <div className="h-6 w-40 rounded-full bg-ink/10 animate-pulse" />
          <div className="h-4 w-12 rounded-full bg-gold/40 animate-pulse" />
        </div>
        <div className="mt-3 h-3.5 w-64 rounded-full bg-ink/8 animate-pulse" />
      </div>

      {/* Mobile Center-Focus Rail Skeleton (< 860px) */}
      <div className="flex w-full flex-col items-center overflow-hidden md:hidden">
        <div className="relative h-[380px] w-full">
          {/* Mobile Gold-tinted Rail Bar */}
          <div className="absolute inset-x-0 top-7 h-3 bg-gold/35 animate-pulse" />

          {/* Left Peeking Garment */}
          <div className="absolute left-0 top-10 flex -translate-x-1/3 scale-75 flex-col items-center opacity-70">
            <div className="h-6 w-4 rounded-t-full border-2 border-b-0 border-gold/50" />
            <div className="h-64 w-44 rounded-2xl bg-ink/8 animate-pulse" />
          </div>

          {/* Center Hero Garment */}
          <div className="absolute left-1/2 top-10 flex -translate-x-1/2 flex-col items-center">
            <div className="h-6 w-4 rounded-t-full border-2 border-b-0 border-gold/60" />
            <div className="relative h-72 w-52 rounded-2xl bg-ink/10 animate-pulse">
              <div className="absolute -right-2 top-10 h-14 w-10 -rotate-3 rounded bg-wall-highlight ring-1 ring-gold/40" />
            </div>
          </div>

          {/* Right Peeking Garment */}
          <div className="absolute right-0 top-10 flex translate-x-1/3 scale-75 flex-col items-center opacity-70">
            <div className="h-6 w-4 rounded-t-full border-2 border-b-0 border-gold/50" />
            <div className="h-64 w-44 rounded-2xl bg-ink/8 animate-pulse" />
          </div>
        </div>

        {/* Mobile Caption & Controls Skeleton */}
        <div className="mt-2 flex flex-col items-center gap-2.5">
          <div className="h-3 w-28 rounded-full bg-ink/10 animate-pulse" />
          <div className="h-8 w-48 rounded-full bg-ink/12 animate-pulse" />
          <div className="h-4 w-12 rounded-full bg-gold/45 animate-pulse" />
          <div className="mt-2 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-ink/10 animate-pulse" />
            <div className="h-10 w-32 rounded-full bg-ink/15 animate-pulse" />
            <div className="h-10 w-10 rounded-full bg-ink/10 animate-pulse" />
          </div>
        </div>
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
      className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-gold-deep/30 bg-wall-highlight/85 px-6 py-10 text-center"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-gold-deep">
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
          className="mt-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-gold-light transition-opacity hover:opacity-90"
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
      <p className="font-mono text-xs uppercase tracking-widest text-gold-deep">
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
          className="mt-2 rounded-full border border-gold-deep/40 px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-gold hover:text-ink"
        >
          Reset Filters
        </button>
      )}
    </div>
  );
}
