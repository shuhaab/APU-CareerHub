export default function Loading() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-8" aria-label="Loading page" aria-busy="true">
      <div className="mx-auto max-w-7xl motion-safe:animate-pulse">
        <div className="flex h-16 items-center justify-between bg-felt px-5">
          <div className="h-3 w-28 bg-sidebar-foreground/40" />
          <div className="h-9 w-24 bg-sidebar-foreground/20" />
        </div>

        <div className="mt-10 max-w-2xl space-y-4">
          <div className="h-12 w-4/5 bg-track" />
          <div className="h-4 w-full bg-track" />
          <div className="h-4 w-2/3 bg-track" />
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-64 border border-border bg-card" />
          ))}
        </div>
        <p className="sr-only">Loading the latest portal information…</p>
      </div>
    </main>
  );
}
