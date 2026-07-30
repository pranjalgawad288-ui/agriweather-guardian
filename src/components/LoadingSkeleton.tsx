export function LoadingSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading weather">
      <div className="h-64 animate-pulse rounded-[2rem] bg-muted" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-3xl bg-muted" />
        ))}
      </div>
      <div className="h-44 animate-pulse rounded-3xl bg-muted" />
      <div className="h-52 animate-pulse rounded-3xl bg-muted" />
    </div>
  );
}
